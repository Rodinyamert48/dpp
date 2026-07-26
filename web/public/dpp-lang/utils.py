def dosyayi_oku(dosya_yolu):
    with open(dosya_yolu, "r", encoding="utf-8") as f:
        return f.read()


def baslik_goster():
    print("D++ (DPP) Programlama Dili v1.0")
    print("Tamamen Turkce sintaks ile kodlama")
    print("-" * 40)
