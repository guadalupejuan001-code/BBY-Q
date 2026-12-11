// Independent optimized classical controls: identical topology and SGD.
// The learning path of BBY Q remains XI; this executable is only an examiner.
#include <array>
#include <chrono>
#include <cmath>
#include <cstdint>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>
using Row=std::array<double,65>;
using Clock=std::chrono::steady_clock;
template<bool Seeded> struct Model {
  static constexpr int width=Seeded?4:32, count=2*width;
  std::array<double,count> w{};
  std::array<int,64> signs{};
  explicit Model(uint64_t seed){
    for(auto& s:signs){seed=(seed*1103515245ULL+12345ULL)%2147483648ULL;s=seed>=1073741824ULL?1:-1;}
  }
  double run(const Row& row, bool train){
    std::array<double,count> x{};
    if constexpr(Seeded) {
      for(int i=0;i<64;i++)x[4*(i/32)+(i%4)]+=signs[i]*row[i];
    } else {
      for(int i=0;i<64;i++)x[i]=row[i];
    }
    double p[2]={0,0};
    for(int h=0;h<2;h++)for(int j=0;j<width;j++)p[h]+=x[h*width+j]*w[h*width+j];
    double error=.5*(std::sin(p[0])+std::sin(p[1]))-row[64];
    if(train){
      const double lr=Seeded?.8:6.4;
      for(int h=0;h<2;h++){
        double d=lr*.5*error*std::cos(p[h]);
        for(int j=0;j<width;j++)w[h*width+j]-=d*x[h*width+j];
      }
    }
    return error*error;
  }
};
template<bool Seeded> void evaluate(const std::vector<Row>& rows,uint64_t seed){
  Model<Seeded> m(seed);int old=0;double elapsed=0;
  for(int n:{64,256,1024}){
    const auto start=Clock::now();
    for(int i=old;i<n;i++)m.run(rows[i],true);
    elapsed+=std::chrono::duration<double,std::milli>(Clock::now()-start).count();
    old=n;
    double mse=0;
    for(int i=1024;i<1152;i++)mse+=m.run(rows[i],false);
    std::cout<<n<<" "<<mse/128.0<<" "<<elapsed;
    for(double x:m.w)std::cout<<" "<<x;
    std::cout<<"\n";
  }
}
int main(int argc,char** argv){
  if(argc!=4)throw std::runtime_error("dense|seed SEED FILE");
  std::vector<Row> rows(1152);std::ifstream in(argv[3],std::ios::binary);
  if(!in.read(reinterpret_cast<char*>(rows.data()),rows.size()*sizeof(Row))||in.peek()!=EOF)
    throw std::runtime_error("bad dataset");
  std::cout<<std::setprecision(17);
  const auto seed=std::stoull(argv[2]);
  if(std::string(argv[1])=="dense")evaluate<false>(rows,seed);
  else if(std::string(argv[1])=="seed")evaluate<true>(rows,seed);
  else throw std::runtime_error("bad mode");
}
