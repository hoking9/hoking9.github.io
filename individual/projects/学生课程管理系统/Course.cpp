#include "Course.h"
Course::Course() = default;
Course::Course(string c, string n, int cr) 
    : code(c), name(n), credit(cr), selectNum(0) {}

string Course::getCode() const
{ 
    return code; 
}
string Course::getName() const 
{
    return name;
}
int Course::getCredit() const
{ 
    return credit;
}
int Course::getSelectNum() const 
{
    return selectNum;
}

void Course::setName(string n) 
{ 
    name = n; 
}
void Course::setCredit(int cr) 
{
    credit = cr;
}
void Course::addSelectNum() 
{
    selectNum++;
}
void Course::subSelectNum() 
{
    selectNum--; 
}

// 展示课程信息
void Course::showInfo() const 
{
    cout << "课程代码：" << code << " 名称：" << name << " 学分：" << credit << " 选课人数：" << selectNum;
}

// 序列化
string Course::toString() const 
{
    return code + "," + name + "," + to_string(credit) + "," + to_string(selectNum) + "\n";
}

// 反序列化
Course Course::fromString(const string& line) 
{
    size_t pos1 = line.find(',');
    size_t pos2 = line.find(',', pos1 + 1);
    size_t pos3 = line.find(',', pos2 + 1);
    string c = line.substr(0, pos1);
    string n = line.substr(pos1 + 1, pos2 - pos1 - 1);
    int cr = stoi(line.substr(pos2 + 1, pos3 - pos2 - 1));
    int sn = stoi(line.substr(pos3 + 1));
    Course course(c, n, cr);
    course.selectNum = sn;
    return course;
}