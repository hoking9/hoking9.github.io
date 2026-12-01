#pragma once
#include <iostream>
#include <string>
#include <vector>
#include <fstream>
#include <algorithm>
#include <windows.h>

using namespace std;

// 控制台颜色枚举
enum class ConsoleColor {
    Red = 4,
    Green = 2,
    Yellow = 6,
    White = 7
};

// 设置控制台文字颜色
inline void setConsoleColor(ConsoleColor color) {
    SetConsoleTextAttribute(GetStdHandle(STD_OUTPUT_HANDLE), (WORD)color);
}

// 恢复默认颜色
inline void resetConsoleColor() {
    setConsoleColor(ConsoleColor::White);
}

// 二次确认函数（仅main用，返回true=确认，false=取消）
inline bool confirmOperation(const string& opDesc) {
    char choice;
    cout << "确认要执行【" << opDesc << "】吗？(Y/N)：";
    cin >> choice;
    cin.ignore();
    return (toupper(choice) == 'Y');
}