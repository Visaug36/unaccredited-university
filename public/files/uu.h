// =====================================================================
//  uu.h  -  the official header of CPP 210 at Unaccredited University
//  "Fake degree. Real skills."
//
//  Author   : Dr. Connie Nullptr, Faculty of Undefined Behaviour
//  Reviewed : TA Tamsin Fixwell (who fixed three of the comments)
//  Std      : C++17 (g++ -std=c++17 main.cpp)
//
//  Everything in here is real, compilable C++. The names are jokes;
//  the C++ is the real thing.
// =====================================================================
#pragma once

#include <iostream>
#include <stdexcept>
#include <string>
#include <vector>

namespace uu {

// ---------------------------------------------------------------------
//  announce(): prints a message the official university way.
// ---------------------------------------------------------------------
inline void announce(const std::string& message) {
    std::cout << "[UU] " << message << std::endl;
}

// ---------------------------------------------------------------------
//  Patience: Dr. Nullptr's patience. A counter that can only go DOWN.
//  ++ and += compile fine. They just do nothing. Patience does not
//  regenerate during office hours.
// ---------------------------------------------------------------------
class Patience {
    int left_;

public:
    explicit Patience(int amount = 100) : left_(amount < 0 ? 0 : amount) {}

    Patience& operator--() {            // --patience
        if (left_ > 0) --left_;
        return *this;
    }
    Patience operator--(int) {          // patience--
        Patience before = *this;
        --(*this);
        return before;
    }
    Patience& operator-=(int n) {
        while (n-- > 0) --(*this);
        return *this;
    }
    Patience& operator++() { return *this; }        // does not regenerate
    Patience operator++(int) { return *this; }      // still no
    Patience& operator+=(int) { return *this; }     // nice try

    int count() const { return left_; }
    bool gone() const { return left_ == 0; }
    operator int() const { return left_; }          // lets you print it or compare it
};

// ---------------------------------------------------------------------
//  postpone(): procrastination as a function. Says yes, returns before
//  doing anything. The task you pass in is never called.
// ---------------------------------------------------------------------
template <typename Task>
inline bool postpone(Task&&) {
    return false;                       // filed under "later"
}
inline bool postpone() { return false; }

// ---------------------------------------------------------------------
//  promise(): ask Prof. Seymour Later when he will teach his class.
//  It always resolves the same way.
// ---------------------------------------------------------------------
inline std::string promise(const std::string& plan = "class at 9?") {
    (void)plan;                         // he did not read it either
    return "definitely next week";
}

// ---------------------------------------------------------------------
//  NoShow: the default exception. Thrown five minutes after class
//  was supposed to start.
// ---------------------------------------------------------------------
class NoShow : public std::runtime_error {
public:
    explicit NoShow(const std::string& who = "Prof. Later")
        : std::runtime_error(who + " did not show up") {}
};

[[noreturn]] inline void no_show(const std::string& who = "Prof. Later") {
    throw NoShow(who);
}

// hope { ... } cope (const NoShow& e) { ... }   ==   try / catch
#define hope try
#define cope catch

// ---------------------------------------------------------------------
//  Codebase: confidence goes UP as bugs go DOWN. You cannot set the
//  confidence yourself. You have to fix the bugs. Like real life.
// ---------------------------------------------------------------------
class Codebase {
    int bugs_;
    int confidence_;

public:
    explicit Codebase(int bugs = 10) : bugs_(bugs < 0 ? 0 : bugs), confidence_(100 - bugs_ * 10) {
        if (confidence_ < 0) confidence_ = 0;
    }

    void fix_bug(int n = 1) {
        while (n-- > 0 && bugs_ > 0) {
            --bugs_;
            confidence_ += 10;
        }
    }

    int bugs() const { return bugs_; }
    int confidence() const { return confidence_; }
    bool ready_to_ship() const { return bugs_ == 0; }

    void report() const {
        uu::announce("shipping at " + std::to_string(confidence_) + "% confidence");
    }
};

// ---------------------------------------------------------------------
//  eta(): where is Prof. Later? Returned by value, always the same.
// ---------------------------------------------------------------------
struct Eta {
    int minutes_away;
    bool arrived;
};

inline Eta eta() { return Eta{5, false}; }

// ---------------------------------------------------------------------
//  excuses(): Prof. Later's official excuse archive, oldest first.
//  A real std::vector<std::string>, so you can loop over it, count it,
//  sort it.
// ---------------------------------------------------------------------
inline std::vector<std::string> excuses() {
    return {"my alarm was set to PM", "the lecture hall moved again", "five minutes away",
            "my alarm clock needed an update", "stuck in a meeting about meetings"};
}

}  // namespace uu
