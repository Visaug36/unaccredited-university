import { mcq, tf, fill, out } from '../kit.js';
export default {
  2: [
    out('What does this print?', 'int a = 7, b = 2;\nstd::cout << a / b << " " << a % b << " " << a / 2.0;', '3 1 3.5', 'int / int truncates; 7 / 2.0 is a double.'),
  ],
  3: [
    out('What does this print?', 'int x = 5;\nif (x > 3 && x < 5) std::cout << "A";\nelse if (x >= 5 || x == 0) std::cout << "B";\nelse std::cout << "C";', 'B'),
  ],
  4: [
    out('What does this print?', 'for (int i = 0; i < 10; i += 3) {\n  if (i == 6) continue;\n  std::cout << i;\n}', '039'),
  ],
  5: [
    out('What does this print?', 'void f(int a, int& b) { a++; b++; }\nint main() { int x = 1, y = 1; f(x, y); std::cout << x << y; }', '12'),
  ],
  6: [
    out('What does this print?', 'std::vector<int> v{4, 1, 3};\nv.push_back(v[0] + v.back());\nstd::cout << v.size() << " " << v[3];', '4 7'),
    tf('v.at(10) on a 5-item vector throws std::out_of_range, but v[10] is undefined behaviour.', true),
  ],
  7: [
    mcq('A class has a private member int bugs_. Which line in main() fails to compile?', ['app.bugs_ = 3;', 'app.bugs();', 'Codebase app(4);', 'std::cout << app.bugs();'], 0),
  ],
  8: [
    mcq('auto p = std::make_unique<int>(5); auto q = p; What happens?', ['Compile error: unique_ptr cannot be copied (use std::move)', 'q and p share the int', 'q is null', 'It copies the int'], 0),
  ],
  9: [
    out('What does this print?', 'try { throw std::runtime_error("segfault"); std::cout << "A"; }\ncatch (const std::exception& e) { std::cout << e.what(); }\nstd::cout << "!";', 'segfault!'),
  ],
  10: [
    out('What does this print?', 'std::map<std::string,int> m{{"b",2},{"a",1}};\nm["c"];\nfor (auto& [k, v] : m) std::cout << k << v;', 'a1b2c0', 'map keeps keys sorted, and m["c"] inserts a zero.'),
  ],
};
