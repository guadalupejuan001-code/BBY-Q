#pragma once
#include "franky.hpp"
namespace franky {
bool valid_name(const string& name);
string identity();
string private_base();
void pair_host(const string& base,const string& file);
void authorize(const string& base);
string project_state(const string& base,int fd);
Json measure(const Context&,const Json&);
Json operations(const Context&,const Json&);
}
