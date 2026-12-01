#pragma once
#include "Common.h"

class Course {
private:
    string code;
    string name;
    int credit = 0;
    int selectNum = 0;
public:
    Course();
    Course(string c, string n, int cr);

    string getCode() const;
    string getName() const;
    int getCredit() const;
    int getSelectNum() const;

    void setName(string n);
    void setCredit(int cr);
    void addSelectNum();
    void subSelectNum();

    // 展示课程信息
    void showInfo() const;

    // 序列化
    string toString() const;

    // 反序列化
    static Course fromString(const string& line);
};