#include "Utils.h"

bool isEmptyOrWhitespace(const string& str) {
    for (char c : str) {
        if (!isspace(static_cast<unsigned char>(c))) {
            return false;
        }
    }
    return true;
}

bool isPositiveInteger(int num) {
    return num > 0;
}

bool isLengthValid(const string& str, int minLen, int maxLen) {
    int len = str.size();
    return len >= minLen && len <= maxLen;
}

bool isAlphanumeric(const string& str) {
    for (char c : str) {
        if (!isalnum(static_cast<unsigned char>(c))) {
            return false;
        }
    }
    return true;
}