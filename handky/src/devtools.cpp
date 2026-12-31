// FRANKY Digital Body. Local C/C++ build, test and instrumented diagnosis.
// The coordinator decides whether a trusted local source may be compiled.
#include "franky.hpp"
#include <algorithm>
#include <array>
#include <charconv>
#include <chrono>
#include <cerrno>
#include <cstring>
#include <elf.h>
#include <fcntl.h>
#include <sstream>
#include <sys/stat.h>
#include <unistd.h>

namespace franky {
namespace {
using Clock = std::chrono::steady_clock;
constexpr size_t MAX_ELF = 32U << 20;
constexpr size_t MAX_SOURCE = 4U << 20;
constexpr size_t MAX_OUTPUT = 32U << 10;
constexpr int MAX_DIAGNOSTICS = 48;
constexpr int MAX_FRAMES = 24;

[[noreturn]] void invalid(const string& message) {
    throw std::runtime_error(message);
}

struct Fd {
    int value;
    explicit Fd(int n): value(n) {}
    ~Fd() {if (value >= 0) ::close(value);}
    Fd(const Fd&) = delete;
    Fd& operator=(const Fd&) = delete;
};

void stage_source(const string& path, const Bytes& data) {
    Fd fd(::open(path.c_str(), O_WRONLY | O_CLOEXEC | O_CREAT | O_EXCL | O_NOFOLLOW, 0600));
    if (fd.value < 0) invalid("No se pudo preparar el fuente en el directorio temporal");
    for (size_t i = 0; i < data.size();) {
        ssize_t n = ::write(fd.value, data.data() + i, data.size() - i);
        if (n < 0 && errno == EINTR) continue;
        if (n <= 0) invalid("No se pudo escribir el fuente completo");
        i += size_t(n);
    }
}

// Check the exact artifact before executing it or copying it into the project.
Bytes read_executable(const string& path) {
    Fd fd(::open(path.c_str(), O_RDONLY | O_CLOEXEC | O_NOFOLLOW | O_NONBLOCK));
    struct stat st{};
    if (fd.value < 0 || fstat(fd.value, &st) || !S_ISREG(st.st_mode)
        || st.st_size < off_t(sizeof(Elf64_Ehdr)) || st.st_size > off_t(MAX_ELF)
        || !(st.st_mode & S_IXUSR)) invalid("El compilador no produjo un ejecutable válido de hasta 32 MiB");
    Bytes result(size_t(st.st_size));
    for (size_t i = 0; i < result.size();) {
        ssize_t n = ::read(fd.value, result.data() + i, result.size() - i);
        if (n < 0 && errno == EINTR) continue;
        if (n <= 0) invalid("Lectura incompleta del ejecutable");
        i += size_t(n);
    }
    Elf64_Ehdr header{};
    std::memcpy(&header, result.data(), sizeof header);
    if (std::memcmp(header.e_ident, ELFMAG, SELFMAG)
        || header.e_ident[EI_CLASS] != ELFCLASS64 || header.e_ident[EI_DATA] != ELFDATA2LSB
        || header.e_machine != EM_X86_64 || (header.e_type != ET_DYN && header.e_type != ET_EXEC)
        || !header.e_entry) invalid("El artefacto no cumple el destino ELF64 x86-64");
    return result;
}

// Keep text suitable for a plain-text UI, not a terminal emulator.
string display_text(const string& text, const string& temp) {
    string out = clean_utf8(text);
    for (char& c : out) {
        auto v = static_cast<unsigned char>(c);
        if ((v < 32 && v != 10 && v != 9) || v == 127) c = ' ';
    }
    if (!temp.empty()) {
        size_t p = 0;
        while ((p = out.find(temp, p)) != string::npos) out.replace(p++, temp.size(), ".");
    }
    return out;
}

Json receipt(const Process& p, const string& temp) {
    Json j;
    j.set("code", int64_t(p.code));
    j.set("signal", int64_t(p.signal));
    j.boolean("timed_out", p.timeout);
    j.boolean("truncated", p.truncated);
    j.set("stdout", display_text(p.out, temp));
    j.set("stderr", display_text(p.err, temp));
    j.set("wall_us", p.wall_us);
    j.set("cpu_us", p.cpu_us);
    j.set("max_rss_kib", p.rss_kib);
    return j;
}

bool finished(const Process& p) {
    return !p.timeout && p.signal == 0 && p.code == 0;
}

bool number_at(const string& s, size_t& p, int& v) {
    if (p >= s.size()) return false;
    const auto result = std::from_chars(s.data() + p, s.data() + s.size(), v);
    if (result.ec != std::errc{} || v < 0) return false;
    p = size_t(result.ptr - s.data());
    return true;
}

struct Report {
    Json diagnostics = Json::array();
    Json frames = Json::array();
    bool sanitizer = false;
    bool limited = false;
    string filename;
    string local;
    Report(string name, string copy): filename(std::move(name)), local(std::move(copy)) {}

    // GCC and sanitizer diagnostics contain SOURCE:LINE[:COLUMN]. Keep stack
    // entries separate from primary diagnostics to enable editor navigation.
    void parse(const string& text, bool runtime) {
        std::istringstream input(text);
        string line;
        while (std::getline(input, line)) {
            const auto begin = line.find_first_not_of(" \t");
            if (begin == string::npos) continue;
            const bool frame = runtime && line[begin] == '#';
            const size_t source = line.find(local + ":");
            int row = 0, col = 0;
            size_t position = 0;
            if (source != string::npos &&
                (source == 0 || line[source-1] == '/' || line[source-1] == ' ')) {
                position = source + local.size() + 1;
                if (!number_at(line, position, row)) row = 0;
                if (row && position < line.size() && line[position] == ':') {
                    ++position;
                    if (!number_at(line, position, col)) col = 0;
                }
            }
            if (frame) {
                if (frames.length() >= MAX_FRAMES) { limited = true; continue; }
                size_t offset = begin + 1;
                int index = 0;
                if (!number_at(line, offset, index)) continue;
                Json f;
                f.set("index", int64_t(index));
                f.set("text", clean_utf8(line.substr(begin, 512)));
                if (row) {
                    f.set("file", filename);
                    f.set("line", int64_t(row));
                    if (col) f.set("column", int64_t(col));
                }
                frames.add(f);
                continue;
            }
            const bool asan = runtime && (line.find("ERROR: AddressSanitizer:") != string::npos
                || line.find("AddressSanitizer:DEADLYSIGNAL") != string::npos);
            const bool ubsan = runtime && row && line.find("runtime error: ") != string::npos;
            if (asan || ubsan) sanitizer = true;
            if (!row && !asan) continue;
            if (diagnostics.length() >= MAX_DIAGNOSTICS) { limited = true; continue; }
            if (runtime && !asan && !ubsan) continue;
            const auto message = line.find_first_not_of(": ", position);
            string detail = message == string::npos ? line : line.substr(message, 1024);
            string severity = "error";
            if (detail.rfind("warning: ", 0) == 0) severity = "warning";
            else if (detail.rfind("note: ", 0) == 0) severity = "note";
            Json d;
            d.set("severity", severity);
            d.set("origin", asan ? "asan" : ubsan ? "ubsan" : "compiler");
            d.set("message", clean_utf8(detail));
            if (row) {
                d.set("file", filename);
                d.set("line", int64_t(row));
                if (col) d.set("column", int64_t(col));
            }
            diagnostics.add(d);
        }
    }
    void attach(Json& result) const {
        result.set("diagnostics", diagnostics);
        result.set("frames", frames);
        result.boolean("diagnostic_limit", limited);
    }
};

Json reject(Json result, const Report& report, const string& stage, const string& message) {
    result.boolean("ok", false);
    result.set("error", message);
    result.set("failed_stage", stage);
    report.attach(result);
    return result;
}

string mx_compiler() {
    std::array<char, 4096> path{};
    const auto len = ::readlink("/proc/self/exe", path.data(), path.size());
    if (len <= 0 || size_t(len) == path.size()) invalid("No se encontró la carpeta de FRANKY");
    const string executable(path.data(), size_t(len));
    const string compiler = executable.substr(0, executable.rfind('/') + 1) + "mxc";
    if (::access(compiler.c_str(), X_OK)) invalid("Falta el compilador mxc junto a FRANKY");
    return compiler;
}

bool unsigned_decimal(const string& s) {
    uint64_t value = 0;
    const auto end = s.data() + s.size();
    const auto parsed = std::from_chars(s.data(), end, value);
    return parsed.ec == std::errc{} && parsed.ptr == end && std::to_string(value) == s;
}

Json mx_test(const Context& ctx, const Json& request, const string& source, int64_t timeout) {
    const string action = request.str("action", "check");
    const bool test = action == "test";
    if (!test && action != "check") invalid("MX admite check o test");
    if (request.has("destination") || request.has("expected_stdout"))
        invalid("MX emplea expected_value y no admite destination");
    if (!test && (request.has("entry") || request.has("args") || request.has("expected_value")))
        invalid("entry, args y expected_value requieren test");
    const string compiler = mx_compiler();
    const string local = "main.mx";
    const string entry = request.str("entry");
    const string expected = request.str("expected_value");
    const bool compare = request.has("expected_value");
    std::vector<string> command{compiler, "run", local, entry};
    if (test) {
        if (entry.empty() || entry.size() > 128 || (entry[0] >= '0' && entry[0] <= '9')
            || entry.find_first_not_of("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_") != string::npos)
            invalid("Se requiere el nombre de una función de prueba MX");
        if (compare && !unsigned_decimal(expected)) invalid("expected_value requiere una cadena decimal u64");
        if (request.has("args")) {
            const Json args = request.get("args");
            if (args.length() > 16) invalid("MX acepta hasta 16 argumentos");
            for (int i = 0; i < args.length(); ++i) {
                const int64_t value = args.at(i).integer();
                if (value < 0) invalid("Los argumentos de MX deben ser enteros no negativos");
                command.push_back(std::to_string(value));
            }
        }
        command.insert(command.end(), {"--mem=65536", "--budget=10000000", "--jobs=1", "--no-cache"});
    }
    ctx.phase("read_source");
    const Bytes data = ctx.read(source);
    if (data.empty() || data.size() > 1024 * 1024 || std::find(data.begin(), data.end(), 0) != data.end())
        invalid("Se requiere un fuente de texto MX de 1 byte a 1 MiB sin NUL");
    ctx.check();
    stage_source(ctx.temp + "/" + local, data);
    Json result;
    result.set("source", source);
    result.set("source_sha256", sha256(data));
    result.set("compiler", "mxc");
    result.set("language", "MX Sistemas");
    result.set("action", action);
    result.set("timeout_ms", timeout);
    Report report(source, local);
    ctx.phase("mx_check");
    const auto start = Clock::now();
    const auto p = run(ctx, {compiler, "check", local, "--jobs=1", "--no-cache"}, int(timeout), 1024, {}, MAX_OUTPUT);
    const auto checked = receipt(p, ctx.temp);
    result.set("check", checked);
    report.parse(checked.str("stderr"), false);
    if (!finished(p)) return reject(result, report, "check", p.timeout
        ? "Se agotó el tiempo de validación de MX" : "MX rechazó el módulo");
    if (test) {
        const auto elapsed = std::chrono::duration_cast<std::chrono::milliseconds>(Clock::now() - start).count();
        if (elapsed >= timeout) return reject(result, report, "test", "Se agotó el presupuesto antes de la prueba");
        result.set("entry", entry);
        result.set("execution", "mxir");
        ctx.phase("mx_test");
        auto q = run(ctx, command, int(timeout - elapsed), 1024, {}, MAX_OUTPUT);
        const auto tested = receipt(q, ctx.temp);
        result.set("test", tested);
        report.parse(tested.str("stderr"), false);
        if (!finished(q)) return reject(result, report, "test", q.timeout
            ? "Se agotó el tiempo de la prueba MX" : "Falló la prueba MX");
        string value = q.out;
        if (!value.empty() && value.back() == '\n') value.pop_back();
        if (q.truncated || !unsigned_decimal(value)) return reject(result, report, "test", "Respuesta u64 de MX inválida");
        result.set("value", value);
        if (compare) {
            result.boolean("value_matches", value == expected);
            if (value != expected) return reject(result, report, "assert_value", "El valor MX difiere del esperado");
        }
    }
    result.boolean("ok", true);
    report.attach(result);
    return result;
}
} // namespace

Json devtools(const Context& ctx, const Json& request) {
    if (!ctx.allow_exec) invalid("FRANKY necesita --allow-exec para compilar o ejecutar código local de confianza");
    const string tool = request.str("tool");
    if (tool != "terminal" && tool != "debug") invalid("Herramienta de desarrollo desconocida");
    const bool debug = tool == "debug";
    const string action = request.str("action", debug ? "test" : "build");
    const bool test = action == "test";
    const string source = request.str("source");
    const auto dot = source.rfind('.');
    const string ext = dot == string::npos ? "" : source.substr(dot);
    const int64_t timeout = request.num("timeout_ms", 15000);
    if (timeout < 100 || timeout > 60000) invalid("timeout_ms fuera de 100..60000");
    if (ext == ".mx" && !debug) return mx_test(ctx, request, source, timeout);
    if (action != "test" && (debug || action != "build")) invalid("Acción incompatible con la herramienta");
    if (request.has("entry") || request.has("args") || request.has("expected_value"))
        invalid("entry, args y expected_value solo son válidos en MX");
    const bool cxx = ext == ".cpp" || ext == ".cc" || ext == ".cxx";
    if (!cxx && ext != ".c") invalid("FRANKY compila un único archivo .c, .cpp, .cc o .cxx");
    const string destination = request.str("destination");
    if (request.has("destination") && (destination.empty() || destination == source || debug))
        invalid("Solo terminal permite una salida ELF nueva y distinta del fuente");
    const bool compare = request.has("expected_stdout");
    const string expected = request.str("expected_stdout");
    if ((compare && !test) || expected.size() > MAX_OUTPUT)
        invalid("expected_stdout requiere una prueba y admite hasta 32768 bytes");
    const string local = cxx ? "main.cpp" : "main.c";
    const string exe = ctx.temp + "/franky-test";
    const string compiler = cxx ? "/usr/bin/g++" : "/usr/bin/gcc";
    if (::access(compiler.c_str(), X_OK)) invalid("No está instalado el compilador " + compiler);
    ctx.phase("read_source");
    const Bytes data = ctx.read(source);
    if (data.empty() || data.size() > MAX_SOURCE || std::find(data.begin(), data.end(), 0) != data.end())
        invalid("Se requiere un fuente de texto de 1 byte a 4 MiB sin NUL");
    ctx.check();
    stage_source(ctx.temp + "/" + local, data);
    Json result;
    result.set("action", action);
    result.set("source", source);
    result.set("source_sha256", sha256(data));
    result.set("language", cxx ? "C++17" : "C17");
    result.set("compiler", compiler);
    result.set("instrumentation", debug ? "ASan+UBSan" : "none");
    result.set("timeout_ms", timeout);
    Report report(source, local);
    std::vector<string> args{compiler, cxx ? "-std=c++17" : "-std=c17", "-march=x86-64",
                             "-Wall", "-Wextra", "-Wpedantic", "-fdiagnostics-plain-output",
                             "-fmessage-length=0", "-fmax-errors=12", "-fdiagnostics-column-unit=byte",
                             "-ffile-prefix-map=" + ctx.temp + "=."};
    if (debug) {
        args.insert(args.end(), {"-Og", "-g", "-fno-omit-frame-pointer", "-fno-optimize-sibling-calls",
                                  "-fsanitize=address,undefined", "-fno-sanitize-recover=all"});
    } else {
        args.emplace_back("-O2");
    }
    args.insert(args.end(), {local, "-o", "franky-test", "-lm"});
    ctx.phase(debug ? "compile_instrumented" : "compile");
    const auto start = Clock::now();
    auto p = run(ctx, args, int(timeout), 1024, {}, MAX_OUTPUT);
    auto built = receipt(p, ctx.temp);
    result.set("compile", built);
    report.parse(built.str("stderr"), false);
    if (!finished(p)) {
        return reject(result, report, "compile", p.timeout
            ? "Se agotó el tiempo de compilación" : "Falló la compilación o el enlace");
    }
    ctx.check();
    const auto artifact = read_executable(exe);
    result.set("elf_sha256", sha256(artifact));
    result.set("elf_bytes", int64_t(artifact.size()));
    if (test) {
        auto elapsed = std::chrono::duration_cast<std::chrono::milliseconds>(Clock::now() - start).count();
        if (elapsed >= timeout) return reject(result, report, "test", "Se agotó el presupuesto antes de la prueba");
        ctx.phase(debug ? "instrumented_test" : "run_tests");
        // ASan reserves a large virtual shadow mapping. RLIMIT_AS prevents
        // initialization. Limit the sanitizer allocator and retain wall/CPU limits.
        std::vector<string> env;
        if (debug) {
            env = {"ASAN_OPTIONS=halt_on_error=1:detect_leaks=0:symbolize=1:color=never:hard_rss_limit_mb=512",
                   "UBSAN_OPTIONS=print_stacktrace=1:halt_on_error=1:color=never:print_summary=1"};
        }
        auto q = run(ctx, {exe}, int(timeout - elapsed), debug ? 0 : 512, env, MAX_OUTPUT);
        auto execution = receipt(q, ctx.temp);
        result.set("test", execution);
        if (debug) {
            ctx.phase("analyze_diagnostics");
            report.parse(execution.str("stderr"), true);
        }
        if (!finished(q)) {
            const char *reason = q.timeout ? "Se agotó el tiempo de prueba"
                : report.sanitizer ? "El diagnóstico instrumentado detectó un fallo"
                : q.signal ? "La prueba terminó por una señal" : "La prueba devolvió un código distinto de cero";
            return reject(result, report, "test", reason);
        }
        if (compare) {
            bool match = !q.truncated && q.out == expected;
            result.boolean("stdout_matches", match);
            if (!match) return reject(result, report, "assert_stdout", q.truncated
                ? "La salida se truncó y no se puede comprobar completa" : "stdout difiere del valor esperado");
        }
    }
    if (!destination.empty()) {
        ctx.check();
        ctx.phase("publish_elf");
        ctx.publish(destination, artifact);
        result.set("destination", destination);
    }
    result.boolean("ok", true);
    report.attach(result);
    return result;
}
} // namespace franky
