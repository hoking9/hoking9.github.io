#include "SelectRecord.h"
SelectRecord::SelectRecord() = default;
SelectRecord::SelectRecord(string sId, string cCode) 
    : stuId(sId), courseCode(cCode) {}

string SelectRecord::getStuId() const 
{
    return stuId;
}
string SelectRecord::getCourseCode() const 
{
    return courseCode;
}

// 序列化（保存到文件）
string SelectRecord::toString() const 
{
    return stuId + "," + courseCode + "\n";
}

// 反序列化（从文件读取）
SelectRecord SelectRecord::fromString(const string& line) 
{
    size_t pos = line.find(',');
    string sId = line.substr(0, pos);
    string cCode = line.substr(pos + 1);
    return SelectRecord(sId, cCode);
}