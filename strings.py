def count_vowels(text):
    return sum(ch in 'аеёиоуыэюя' for ch in text.lower())

def analyze(text):
    words = text.split()
    return {'words': len(words), 'characters': sum(not ch.isspace() for ch in text), 'longest': max(words, key=len, default='')}

if __name__ == '__main__':
    assert '  Python '.strip().lower() == 'python'
    assert count_vowels('Привет') == 2
    assert count_vowels('АЁ') == 2
    assert count_vowels('') == 0
    assert analyze('') == {'words': 0, 'characters': 0, 'longest': ''}
    assert analyze('one two') == {'words': 2, 'characters': 6, 'longest': 'one'}
    assert analyze('one\nthree') == {'words': 2, 'characters': 8, 'longest': 'three'}
    print('7 checks passed')
