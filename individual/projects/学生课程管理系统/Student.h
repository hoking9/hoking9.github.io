#pragma once
#include "Common.h"

class Student {
private:
    string id;
    string name;
    string dept;
public:
    Student();
    Student(string i, string n, string d);

    string getId() const;
    string getName() const;
    string getDept() const;

    void setName(string n);
    void setDept(string d);

    // 展示学生信息（不含选课）
    void showInfo() const;

    // 序列化
    string toString() const;

    // 反序列化
    static Student fromString(const string& line);
};