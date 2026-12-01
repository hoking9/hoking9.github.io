#include "Student.h"
Student::Student() = default;
Student::Student(string i, string n, string d) 
    : id(i), name(n), dept(d) {}

string Student::getId() const
{
    return id;
}
string Student::getName() const 
{
    return name;
}
string Student::getDept() const 
{
    return dept;
}

void Student::setName(string n) 
{
    name = n; 
}
void Student::setDept(string d) 
{
    dept = d;
}

// 展示学生信息（不含选课）
void Student::showInfo() const 
{
    cout << "学号：" << id << " 姓名：" << name << " 系别：" << dept;
}

// 序列化
string Student::toString() const 
{
    return id + "," + name + "," + dept + "\n";
}

// 反序列化
Student Student::fromString(const string& line) 
{
    size_t pos1 = line.find(',');
    size_t pos2 = line.find(',', pos1 + 1);
    string i = line.substr(0, pos1);
    string n = line.substr(pos1 + 1, pos2 - pos1 - 1);
    string d = line.substr(pos2 + 1);
    return Student(i, n, d);
}