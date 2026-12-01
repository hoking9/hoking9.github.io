#pragma once
#include "Common.h"
#include <cctype>

// 检查字符串是否为空或全为空格
bool isEmptyOrWhitespace(const string& str);

// 检查学分是否为正整数
bool isPositiveInteger(int num);

// 检查字符串长度是否在合理范围（2-20字符）
bool isLengthValid(const string& str, int minLen = 2, int maxLen = 20);

// 检查学号/课程代码是否为字母数字组合
bool isAlphanumeric(const string& str);