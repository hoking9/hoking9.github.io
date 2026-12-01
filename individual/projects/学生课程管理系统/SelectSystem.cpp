#include "SelectSystem.h"

// 私有函数实现
Student* SelectSystem::findStudentById(const string& id)
{
    for (auto& stu : studentList) {
        if (stu.getId() == id) return &stu;
    }
    return nullptr;
}

const Student* SelectSystem::findStudentById(const string& id) const
{
    for (const auto& stu : studentList) {
        if (stu.getId() == id) return &stu;
    }
    return nullptr;
}

Course* SelectSystem::findCourseByCode(const string& code) 
{
    for (auto& cou : courseList) {
        if (cou.getCode() == code) return &cou;
    }
    return nullptr;
}

const Course* SelectSystem::findCourseByCode(const string& code) const 
{
    for (const auto& cou : courseList) {
        if (cou.getCode() == code) return &cou;
    }
    return nullptr;
}

// 学生管理实现
bool SelectSystem::addStudent(const string& id, const string& name, const string& dept) 
{
    if (isEmptyOrWhitespace(id)) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "学号不能为空或全为空格！" << endl;
        resetConsoleColor();
        return false;
    }
    if (!isAlphanumeric(id)) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "学号只能包含字母和数字！" << endl;
        resetConsoleColor();
        return false;
    }
    if (isEmptyOrWhitespace(name) || !isLengthValid(name)) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "姓名不能为空且长度需在2-20字符之间！" << endl;
        resetConsoleColor();
        return false;
    }
    if (isEmptyOrWhitespace(dept) || !isLengthValid(dept))
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "系别不能为空且长度需在2-20字符之间！" << endl;
        resetConsoleColor();
        return false;
    }
    if (findStudentById(id) != nullptr) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "学号已存在，添加失败！" << endl;
        resetConsoleColor();
        return false;
    }
    studentList.emplace_back(id, name, dept);
    setConsoleColor(ConsoleColor::Green);
    cout << "学生添加成功！" << endl;
    resetConsoleColor();
    return true;
}

bool SelectSystem::deleteStudent(const string& id) 
{
    for (auto it = studentList.begin(); it != studentList.end(); ++it) {
        if (it->getId() == id) 
        {
            for (auto rit = selectRecords.begin(); rit != selectRecords.end();) {
                if (rit->getStuId() == id) 
                {
                    Course* cou = findCourseByCode(rit->getCourseCode());
                    if (cou) cou->subSelectNum();
                    rit = selectRecords.erase(rit);
                }
                else {
                    rit++;
                }
            }
            studentList.erase(it);
            setConsoleColor(ConsoleColor::Green);
            cout << "学生删除成功！" << endl;
            resetConsoleColor();
            return true;
        }
    }
    setConsoleColor(ConsoleColor::Red);
    cout << "学生不存在，删除失败！" << endl;
    resetConsoleColor();
    return false;
}

bool SelectSystem::modifyStudent(const string& id, const string& newName, const string& newDept) 
{
    if (isEmptyOrWhitespace(newName) || !isLengthValid(newName)) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "新姓名不能为空且长度需在2-20字符之间！" << endl;
        resetConsoleColor();
        return false;
    }
    if (isEmptyOrWhitespace(newDept) || !isLengthValid(newDept)) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "新系别不能为空且长度需在2-20字符之间！" << endl;
        resetConsoleColor();
        return false;
    }
    Student* stu = findStudentById(id);
    if (stu == nullptr) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "学生不存在，修改失败！" << endl;
        resetConsoleColor();
        return false;
    }
    stu->setName(newName);
    stu->setDept(newDept);
    setConsoleColor(ConsoleColor::Green);
    cout << "学生信息修改成功！" << endl;
    resetConsoleColor();
    return true;
}

void SelectSystem::showAllStudents() const 
{
    if (studentList.empty()) {
        cout << "暂无学生数据！" << endl;
        return;
    }
    setConsoleColor(ConsoleColor::Yellow);
    cout << "==================== 学生列表 ====================" << endl;
    resetConsoleColor();
    for (const auto& stu : studentList) {
        stu.showInfo();
        vector<string> courseCodes = getSelectedCoursesByStuId(stu.getId());
        if (!courseCodes.empty()) {
            cout << " | 选修课程：";
            for (size_t i = 0; i < courseCodes.size(); i++) {
                const Course* cou = findCourseByCode(courseCodes[i]);
                if (cou) {
                    cout << cou->getName() << "(" << courseCodes[i] << ")";
                    if (i != courseCodes.size() - 1) cout << " | ";
                }
            }
        }
        else {
            cout << " | 选修课程：无";
        }
        cout << endl;
    }
}

// 课程管理实现
bool SelectSystem::addCourse(const string& code, const string& name, int credit) {
    if (isEmptyOrWhitespace(code)) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "课程代码不能为空或全为空格！" << endl;
        resetConsoleColor();
        return false;
    }
    if (!isAlphanumeric(code)) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "课程代码只能包含字母和数字！" << endl;
        resetConsoleColor();
        return false;
    }
    if (isEmptyOrWhitespace(name) || !isLengthValid(name)) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "课程名称不能为空且长度需在2-20字符之间！" << endl;
        resetConsoleColor();
        return false;
    }
    if (!isPositiveInteger(credit)) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "学分必须是正整数！" << endl;
        resetConsoleColor();
        return false;
    }
    if (findCourseByCode(code) != nullptr)
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "课程代码已存在，添加失败！" << endl;
        resetConsoleColor();
        return false;
    }
    courseList.emplace_back(code, name, credit);
    setConsoleColor(ConsoleColor::Green);
    cout << "课程添加成功！" << endl;
    resetConsoleColor();
    return true;
}

bool SelectSystem::deleteCourse(const string& code) 
{
    for (auto it = courseList.begin(); it != courseList.end(); ++it) {
        if (it->getCode() == code) 
        {
            for (auto rit = selectRecords.begin(); rit != selectRecords.end();) {
                if (rit->getCourseCode() == code) 
                {
                    rit = selectRecords.erase(rit);
                }
                else {
                    rit++;
                }
            }
            courseList.erase(it);
            setConsoleColor(ConsoleColor::Green);
            cout << "课程删除成功！" << endl;
            resetConsoleColor();
            return true;
        }
    }
    setConsoleColor(ConsoleColor::Red);
    cout << "课程不存在，删除失败！" << endl;
    resetConsoleColor();
    return false;
}

bool SelectSystem::modifyCourse(const string& code, const string& newName, int newCredit) 
{
    if (isEmptyOrWhitespace(newName) || !isLengthValid(newName))
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "新课程名称不能为空且长度需在2-20字符之间！" << endl;
        resetConsoleColor();
        return false;
    }
    if (!isPositiveInteger(newCredit)) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "新学分必须是正整数！" << endl;
        resetConsoleColor();
        return false;
    }
    Course* cou = findCourseByCode(code);
    if (cou == nullptr) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "课程不存在，修改失败！" << endl;
        resetConsoleColor();
        return false;
    }
    cou->setName(newName);
    cou->setCredit(newCredit);
    setConsoleColor(ConsoleColor::Green);
    cout << "课程信息修改成功！" << endl;
    resetConsoleColor();
    return true;
}

void SelectSystem::showAllCourses() const {
    if (courseList.empty()) 
    {
        cout << "暂无课程数据！" << endl;
        return;
    }
    setConsoleColor(ConsoleColor::Yellow);
    cout << "==================== 课程列表 ====================" << endl;
    resetConsoleColor();
    for (const auto& cou : courseList) {
        cou.showInfo();
        cout << endl;
    }
}

// 选课管理实现
bool SelectSystem::selectCourse(const string& stuId, const string& courseCode) 
{
    if (isCourseSelected(stuId, courseCode))
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "该课程已选，无需重复选择！" << endl;
        resetConsoleColor();
        return false;
    }
    Student* stu = findStudentById(stuId);
    Course* cou = findCourseByCode(courseCode);
    if (stu != nullptr && cou != nullptr)
    {
        cou->addSelectNum();
        selectRecords.emplace_back(stuId, courseCode);
        setConsoleColor(ConsoleColor::Green);
        cout << "选课成功！" << endl;
        resetConsoleColor();
        return true;
    }
    setConsoleColor(ConsoleColor::Red);
    cout << "学生或课程不存在，选课失败！" << endl;
    resetConsoleColor();
    return false;
}

vector<string> SelectSystem::getSelectedCoursesByStuId(const string& stuId) const 
{
    vector<string> codes;
    for (const auto& record : selectRecords)
    {
        if (record.getStuId() == stuId) {
            codes.push_back(record.getCourseCode());
        }
    }
    return codes;
}

bool SelectSystem::isCourseSelected(const string& stuId, const string& courseCode) const 
{
    for (const auto& record : selectRecords) {
        if (record.getStuId() == stuId && record.getCourseCode() == courseCode)
        {
            return true;
        }
    }
    return false;
}

void SelectSystem::querySelectByStuId(const string& stuId) const {
    const Student* stu = findStudentById(stuId);
    if (stu == nullptr) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "学生不存在！" << endl;
        resetConsoleColor();
        return;
    }
    vector<string> courseCodes = getSelectedCoursesByStuId(stuId);
    if (courseCodes.empty()) 
    {
        cout << stu->getName() << "(" << stuId << ") 暂无选课记录！" << endl;
        return;
    }
    setConsoleColor(ConsoleColor::Yellow);
    cout << stu->getName() << "(" << stuId << ") 的选课记录：" << endl;
    resetConsoleColor();
    for (const string& code : courseCodes) {
        const Course* cou = findCourseByCode(code);
        if (cou) 
        {
            cout << "课程代码：" << code << " 课程名称：" << cou->getName() << " 学分：" << cou->getCredit() << endl;
        }
    }
}

// 数据持久化实现
bool SelectSystem::saveDataToFile(const string& stuFile, const string& courseFile, const string& recordFile) 
{
    ofstream stuOut(stuFile);
    if (!stuOut.is_open())
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "学生数据文件打开失败！" << endl;
        resetConsoleColor();
        return false;
    }
    for (const auto& stu : studentList) {
        stuOut << stu.toString();
    }
    stuOut.close();

    ofstream courseOut(courseFile);
    if (!courseOut.is_open()) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "课程数据文件打开失败！" << endl;
        resetConsoleColor();
        return false;
    }
    for (const auto& cou : courseList) {
        courseOut << cou.toString();
    }
    courseOut.close();

    ofstream recOut(recordFile);
    if (!recOut.is_open()) 
    {
        setConsoleColor(ConsoleColor::Red);
        cout << "选课记录文件打开失败！" << endl;
        resetConsoleColor();
        return false;
    }
    for (const auto& rec : selectRecords) {
        recOut << rec.toString();
    }
    recOut.close();

    setConsoleColor(ConsoleColor::Green);
    cout << "所有数据保存成功！" << endl;
    resetConsoleColor();
    return true;
}

bool SelectSystem::loadDataFromFile(const string& stuFile, const string& courseFile, const string& recordFile)
{
    studentList.clear();
    courseList.clear();
    selectRecords.clear();

    ifstream stuIn(stuFile);
    if (stuIn.is_open()) 
    {
        string line;
        while (getline(stuIn, line)) {
            if (!line.empty()) {
                studentList.push_back(Student::fromString(line));
            }
        }
        stuIn.close();
    }

    ifstream courseIn(courseFile);
    if (courseIn.is_open()) 
    {
        string line;
        while (getline(courseIn, line)) {
            if (!line.empty()) {
                courseList.push_back(Course::fromString(line));
            }
        }
        courseIn.close();
    }

    ifstream recIn(recordFile);
    if (recIn.is_open()) 
    {
        string line;
        while (getline(recIn, line)) {
            if (!line.empty()) {
                selectRecords.push_back(SelectRecord::fromString(line));
            }
        }
        recIn.close();
    }

    setConsoleColor(ConsoleColor::Green);
    cout << "所有数据加载成功！" << endl;
    resetConsoleColor();
    return true;
}