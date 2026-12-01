#pragma once
#include "Student.h"
#include "Course.h"
#include "SelectRecord.h"
#include "Utils.h"

class SelectSystem {
private:
    vector<Student> studentList;
    vector<Course> courseList;
    vector<SelectRecord> selectRecords;

    // 查找学生（非const版）
    Student* findStudentById(const string& id);
    // 查找学生（const版）
    const Student* findStudentById(const string& id) const;
    // 查找课程（非const版）
    Course* findCourseByCode(const string& code);
    // 查找课程（const版）
    const Course* findCourseByCode(const string& code) const;

public:
    // 学生管理
    bool addStudent(const string& id, const string& name, const string& dept);
    bool deleteStudent(const string& id);
    bool modifyStudent(const string& id, const string& newName, const string& newDept);
    void showAllStudents() const;

    // 课程管理
    bool addCourse(const string& code, const string& name, int credit);
    bool deleteCourse(const string& code);
    bool modifyCourse(const string& code, const string& newName, int newCredit);
    void showAllCourses() const;

    // 选课管理
    bool selectCourse(const string& stuId, const string& courseCode);
    vector<string> getSelectedCoursesByStuId(const string& stuId) const;
    bool isCourseSelected(const string& stuId, const string& courseCode) const;
    void querySelectByStuId(const string& stuId) const;

    // 数据持久化
    bool saveDataToFile(const string& stuFile = "students.txt", const string& courseFile = "courses.txt", const string& recordFile = "records.txt");
    bool loadDataFromFile(const string& stuFile = "students.txt", const string& courseFile = "courses.txt", const string& recordFile = "records.txt");
};