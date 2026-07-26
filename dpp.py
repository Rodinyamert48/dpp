import sys
import os
from lexer import Lexer
from parser import Parser
from interpreter import Interpreter
from errors import DPPHata
from utils import dosyayi_oku, baslik_goster


def calistir(dosya_yolu):
    if not os.path.exists(dosya_yolu):
        print(f"HATA: Dosya bulunamadi: {dosya_yolu}")
        sys.exit(1)

    if not dosya_yolu.endswith(".dpp"):
        print(f"UYARI: Dosya uzantisi .dpp olmali: {dosya_yolu}")

    kaynak = dosyayi_oku(dosya_yolu)

    lexer = Lexer(kaynak)
    try:
        tokenler = lexer.tokenize()
    except DPPHata as e:
        print(e)
        sys.exit(1)

    parser = Parser(tokenler)
    try:
        ast = parser.cozumle()
    except DPPHata as e:
        print(e)
        sys.exit(1)

    interpreter = Interpreter()
    try:
        interpreter.calistir(ast)
    except DPPHata as e:
        print(e)
        sys.exit(1)


def repl():
    baslik_goster()
    interpreter = Interpreter()

    print("Cikmak icin 'cik' yazin.\n")

    while True:
        try:
            satir = input(">>> ")
        except (EOFError, KeyboardInterrupt):
            print("\nGorusmek uzere!")
            break

        if satir.strip().lower() == "cik":
            print("Gorusmek uzere!")
            break

        if not satir.strip():
            continue

        try:
            lexer = Lexer(satir)
            tokenler = lexer.tokenize()
            parser = Parser(tokenler)
            ast = parser.cozumle()

            for ifade in ast.ifadeler:
                interpreter._ifade_yurut(ifade)
        except DPPHata as e:
            print(e)
        except Exception as e:
            print(f"Beklenmeyen hata: {e}")


def main():
    if len(sys.argv) < 2:
        print("Kullanim: dpp <dosya.dpp>")
        print("          python dpp.py <dosya.dpp>")
        sys.exit(1)

    arg = sys.argv[1]

    if arg == "--repl":
        repl()
    else:
        calistir(arg)


if __name__ == "__main__":
    main()
