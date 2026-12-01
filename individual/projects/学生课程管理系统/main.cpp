#include "SelectSystem.h"
#include <limits>
using namespace std;
void showMenu()
{
    cout << endl;
    setConsoleColor(ConsoleColor::Yellow);
    cout << "========== 学生选修课程系统 ==========" << endl;
    resetConsoleColor();
    cout << "1. 添加学生" << endl;
    cout << "2. 删除学生" << endl;
    cout << "3. 修改学生信息" << endl;
    cout << "4. 查看所有学生" << endl;
    cout << "5. 添加课程" << endl;
    cout << "6. 删除课程" << endl;
    cout << "7. 修改课程信息" << endl;
    cout << "8. 查看所有课程" << endl;
    cout << "9. 学生选课" << endl;
    cout << "10. 查询学生选课记录" << endl;
    cout << "0. 退出系统" << endl;
    setConsoleColor(ConsoleColor::Yellow);
    cout << "======================================" << endl;
    resetConsoleColor();
    cout << "请输入操作编号：";
}

int main() {
    SelectSystem system;
    // 程序启动时自动加载数据
    setConsoleColor(ConsoleColor::Green);
    cout << "程序启动中，正在加载历史数据..." << endl;
    resetConsoleColor();
    system.loadDataFromFile();

    int choice;
    string id, name, dept, code, newName, newDept;
    int credit, newCredit, t = 1;

    while (t) {
        showMenu();
        cin >> choice;
        cin.ignore(); // 清除缓冲区换行符

        switch (choice) {
        case 1:
        {
            string id, name, dept;
            do {
                cout << "请输入学号：";
                getline(cin, id);
                if (isEmptyOrWhitespace(id)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学号不能为空或全为空格！" << endl;
                    resetConsoleColor();
                }
                else if (!isAlphanumeric(id)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学号只能包含字母和数字！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);

            do {
                cout << "请输入姓名：";
                getline(cin, name);
                if (isEmptyOrWhitespace(name) || !isLengthValid(name)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "姓名不能为空且长度需在2-20字符之间！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);

            do {
                cout << "请输入系别：";
                getline(cin, dept);
                if (isEmptyOrWhitespace(dept) || !isLengthValid(dept)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "系别不能为空且长度需在2-20字符之间！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);

            //二次确认
            if (confirmOperation("添加学生")) {
                system.addStudent(id, name, dept);
            }
            else {
                setConsoleColor(ConsoleColor::Yellow);
                cout << "已取消添加学生操作！" << endl;
                resetConsoleColor();
            }
            break;
        }
        case 2:
        {
            string id;
            //学号输入校验
            do {
                cout << "请输入要删除的学生学号：";
                getline(cin, id);
                if (isEmptyOrWhitespace(id)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学号不能为空或全为空格！" << endl;
                    resetConsoleColor();
                }
                else if (!isAlphanumeric(id)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学号只能包含字母和数字！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);
            //二次确认
            if (confirmOperation("删除学生")) {
                system.deleteStudent(id);
            }
            else {
                setConsoleColor(ConsoleColor::Yellow);
                cout << "已取消删除学生操作！" << endl;
                resetConsoleColor();
            }
            break;
        }
        case 3:
        {
            string id, newName, newDept;
            // 1. 校验要修改的学生学号
            do {
                cout << "请输入要修改的学生学号：";
                getline(cin, id);
                if (isEmptyOrWhitespace(id)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学号不能为空或全为空格！" << endl;
                    resetConsoleColor();
                }
                else if (!isAlphanumeric(id)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学号只能包含字母和数字！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);

            // 2. 校验新姓名
            do {
                cout << "请输入新姓名：";
                getline(cin, newName);
                if (isEmptyOrWhitespace(newName) || !isLengthValid(newName)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "新姓名不能为空且长度需在2-20字符之间！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);

            // 3. 校验新系别
            do {
                cout << "请输入新系别：";
                getline(cin, newDept);
                if (isEmptyOrWhitespace(newDept) || !isLengthValid(newDept)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "新系别不能为空且长度需在2-20字符之间！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);

            //二次确认
            if (confirmOperation("修改学生")) {
                system.modifyStudent(id, newName, newDept);
            }
            else {
                setConsoleColor(ConsoleColor::Yellow);
                cout << "已取消修改学生操作！" << endl;
                resetConsoleColor();
            }
            break;
        }
        case 4:
            system.showAllStudents();
            break;
        case 5:
        {
            string code, name;
            int credit;
            cout << "请输入课程代码：";
            getline(cin, code);
            cout << "请输入课程名称：";
            getline(cin, name);
            do {
                cout << "请输入学分：";
                while (!(cin >> credit)) {
                    cin.clear();
                    cin.ignore();
                    setConsoleColor(ConsoleColor::Red);
                    cout << "输入无效！请输入正整数：";
                    resetConsoleColor();
                }
                if (isPositiveInteger(credit)) {
                    break;
                }
                else {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学分必须是正整数！" << endl;
                    resetConsoleColor();
                }
            } while (true);
            if (confirmOperation("添加课程")) {
                system.addCourse(code, name, credit);
            }
            else {
                setConsoleColor(ConsoleColor::Yellow);
                cout << "已取消添加课程操作！" << endl;
                resetConsoleColor();
            }
            break;
        }
        case 6:
        {
            string code;
            // 课程代码输入校验（和学号校验逻辑一致）
            do {
                cout << "请输入要删除的课程代码：";
                getline(cin, code);
                if (isEmptyOrWhitespace(code)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "课程代码不能为空或全为空格！" << endl;
                    resetConsoleColor();
                }
                else if (!isAlphanumeric(code)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "课程代码只能包含字母和数字！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);
            if (confirmOperation("删除课程")) {
                system.deleteCourse(code);
            }
            else {
                setConsoleColor(ConsoleColor::Yellow);
                cout << "已取消删除课程操作！" << endl;
                resetConsoleColor();
            }
            break;
        }
        case 7:
        {
            string code, newName;
            int newCredit;
            cout << "请输入要修改的课程代码：";
            getline(cin, code);
            cout << "请输入新课程名称：";
            getline(cin, newName);
            do {
                cout << "请输入新学分：";
                while (!(cin >> newCredit)) {
                    cin.clear();
                    cin.ignore();
                    setConsoleColor(ConsoleColor::Red);
                    cout << "输入无效！请输入正整数：";
                    resetConsoleColor();
                }
                if (isPositiveInteger(newCredit)) {
                    break;
                }
                else {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "新学分必须是正整数！" << endl;
                    resetConsoleColor();
                }
            } while (true);
            if (confirmOperation("修改课程")) {
                system.modifyCourse(code, newName, newCredit);
            }
            else {
                setConsoleColor(ConsoleColor::Yellow);
                cout << "已取消修改课程操作！" << endl;
                resetConsoleColor();
            }
            break;
        }
        case 8:
            system.showAllCourses();
            break;
        case 9:
        {
            string stuId, courseCode;
            do {
                cout << "请输入学生学号：";
                getline(cin, stuId);
                if (isEmptyOrWhitespace(stuId)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学号不能为空或全为空格！" << endl;
                    resetConsoleColor();
                }
                else if (!isAlphanumeric(stuId)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学号只能包含字母和数字！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);

            do {
                cout << "请输入课程代码：";
                getline(cin, courseCode);
                if (isEmptyOrWhitespace(courseCode)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "课程代码不能为空或全为空格！" << endl;
                    resetConsoleColor();
                }
                else if (!isAlphanumeric(courseCode)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "课程代码只能包含字母和数字！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);

            // 二次确认
            if (confirmOperation("学生")) {
                system.selectCourse(stuId, courseCode);
            }
            else {
                setConsoleColor(ConsoleColor::Yellow);
                cout << "已取消选课操作！" << endl;
                resetConsoleColor();
            }
            break;
        }
        case 10:
        {
            string id;
            // 学生学号输入校验（复用统一校验逻辑）
            do {
                cout << "请输入学生学号：";
                getline(cin, id);
                if (isEmptyOrWhitespace(id)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学号不能为空或全为空格！" << endl;
                    resetConsoleColor();
                }
                else if (!isAlphanumeric(id)) {
                    setConsoleColor(ConsoleColor::Red);
                    cout << "学号只能包含字母和数字！" << endl;
                    resetConsoleColor();
                }
                else {
                    break;
                }
            } while (true);
            system.querySelectByStuId(id);
            break;
        }
        case 0:
            t = 0;
            break;
        default:
            setConsoleColor(ConsoleColor::Red);
            cout << "输入错误，请重新输入！" << endl;
            resetConsoleColor();
            break;
        }
    }
    // 程序退出时自动保存数据
    setConsoleColor(ConsoleColor::Green);
    cout << "正在保存数据，请勿退出..." << endl;
    resetConsoleColor();
    system.saveDataToFile();
    setConsoleColor(ConsoleColor::Green);
    cout << "数据保存成功！感谢使用学生选修课程系统，再见！" << endl;
    resetConsoleColor();
    return 0;
}