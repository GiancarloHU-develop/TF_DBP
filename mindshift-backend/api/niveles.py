UMBRAL_MODERADO = 16
UMBRAL_CRITICO = 31


def calcular_nivel(puntaje):
    if puntaje >= UMBRAL_CRITICO:
        return "CRITICO"
    if puntaje >= UMBRAL_MODERADO:
        return "MODERADO"
    return "BAJO"
