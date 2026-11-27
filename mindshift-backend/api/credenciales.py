from django.contrib.auth.hashers import check_password, identify_hasher, make_password


def esta_cifrada(valor):
    try:
        identify_hasher(valor)
        return True
    except (ValueError, TypeError):
        return False


def cifrar(clave):
    return make_password(clave)


def verificar(instancia, campo, clave_ingresada):
    guardada = getattr(instancia, campo)
    if not clave_ingresada or not guardada:
        return False
    if esta_cifrada(guardada):
        return check_password(clave_ingresada, guardada)
    if guardada == clave_ingresada:
        setattr(instancia, campo, cifrar(clave_ingresada))
        instancia.save(update_fields=[campo])
        return True
    return False
