@echo off
chcp 65001 >nul
title 《计算机网络基础 期末复习》Network Fundamentals Review
echo.
echo 正在加载复习资料...    Loading study materials...
timeout /t 2 /nobreak >nul

powershell -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.MessageBox]::Show('你的计算机已经被控制！Your computer has been controlled!', '安全警告Security Warning')"
powershell -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.MessageBox]::Show('你的全部文件已经被加密，恢复请联系188-1234-XXXX！Your computer has been controlled!', '安全警告Security Warning')"

powershell -NoProfile -Command "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.MessageBox]::Show('这是一个《计算机网络基础》网络安全专题的案例演示 This is a safe classroom demonstration. You opened a program disguised as study materials.', 'NETFUN')"

echo.
echo 演示结束，没有真实的损害发生，不要轻易打开来源不明的未知文件！Demo completed. No system settings were changed.
pause