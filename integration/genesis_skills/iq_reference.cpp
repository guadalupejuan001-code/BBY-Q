// Optimized classical I-Q control. Fixed binary format, no oracle/labels at inference.
#include <array>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <string>
#include <vector>

struct Model {
    std::uint32_t seed, expanded;
    double bias, theta[4], delta[8];
};
static_assert(sizeof(Model) == 112);

struct Sample {
    double x[8], projection[4], target;
};
static Sample encode(unsigned bits, unsigned seed, double target) {
    Sample v{};
    v.target = target;
    for (int i=0;i<8;++i) {
        v.x[i] = (bits >> i & 1) ? 1 : -1;
        seed = (seed*1103515245u+12345u) & 0x7fffffffu;
        v.projection[i%4] += seed >= 1073741824u ? v.x[i] : -v.x[i];
    }
    return v;
}
static double activation(const Model& m, const Sample& v, double& grad) {
    double z = m.bias;
    for (int i=0;i<4;++i) z += m.theta[i]*v.projection[i];
    if (m.expanded) for (int i=0;i<8;++i) z += m.delta[i]*v.x[i];
    double den = 1+std::abs(z);
    double angle = z/den;
    grad = std::cos(angle)/(den*den);
    return std::sin(angle);
}
int main(int argc, char** argv) {
    if (argc!=2) return 1;
    Model m{};
    if (std::string(argv[1])=="fit") {
        if (!std::cin.read(reinterpret_cast<char*>(&m.seed),4)) return 2;
        std::array<Sample,96> training;
        for (auto& v : training) {
            int x=std::cin.get(), y=std::cin.get();
            if (x<0 || y<0 || y>1) return 3;
            v = encode(x,m.seed,2*y-1);
        }
        if (std::cin.peek()!=EOF) return 4;
        for (int epoch=1;epoch<=16;++epoch) {
            int errors=0;
            for (const auto& v:training) {
                double grad;
                double y=activation(m,v,grad);
                errors += (y>=0) != (v.target>0);
                if (y*v.target>=.15) continue;
                double step = grad*v.target*.35;
                m.bias += step;
                if (m.expanded) {
                    for (int i=0;i<8;++i) m.delta[i] += step*v.x[i];
                } else {
                    for (int i=0;i<4;++i) m.theta[i] += (step*.5)*v.projection[i];
                }
            }
            if (epoch==4 && errors) m.expanded=1;
        }
        std::cout.write(reinterpret_cast<char*>(&m),sizeof m);
    } else if (std::string(argv[1])=="predict") {
        if (!std::cin.read(reinterpret_cast<char*>(&m),sizeof m)) return 5;
        for (int b; (b=std::cin.get())!=EOF;) {
            double grad;
            double score=activation(m,encode(b,m.seed,0),grad);
            std::cout.write(reinterpret_cast<char*>(&score),sizeof score);
        }
    } else return 6;
    return !std::cout;
}
