#pragma once
#include "Common.h"

class SelectRecord {
private:
    string stuId;
    string courseCode;
public:
    SelectRecord();
    SelectRecord(string sId, string cCode);

    string getStuId() const;
    string getCourseCode() const;

    // 序列化（保存到文件）
    string toString() const;

    // 反序列化（从文件读取）
    static SelectRecord fromString(const string& line);
};