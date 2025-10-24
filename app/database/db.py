## MIOOOOOOOOO
import pymysql
import json
from sqlalchemy import (
    create_engine,
    desc,
    Column,
    func,
    Integer,
    BigInteger,
    String,
    DateTime,
    Enum,
    Text,
    ForeignKey
)

from sqlalchemy.orm import sessionmaker, declarative_base, relationship, joinedload
from datetime import datetime   
from collections import defaultdict



DB_NAME = "tarea2"
DB_USERNAME = "cc5002"
DB_PASSWORD = "programacionweb" 
DB_HOST = "localhost"
DB_PORT = 3306
DB_CHARSET = "utf8"

DATABASE_URL = f"mysql+pymysql://{DB_USERNAME}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

engine = create_engine(DATABASE_URL, echo=True, future=True)
SessionLocal = sessionmaker(bind=engine)

Base = declarative_base()

class Region(Base):
    __tablename__ = "region"
    id = Column(Integer, primary_key=True)
    nombre = Column(String(200), nullable=False)
    comunas = relationship('Comuna', backref='region', lazy=True)

class Comuna(Base):
    __tablename__ = "comuna"
    id = Column(Integer, primary_key=True)
    nombre = Column(String(200), nullable=False)
    region_id = Column(Integer,  ForeignKey('region.id'), nullable=False)
    avisos = relationship('AvisoAdopcion', backref='comuna', lazy=True)

class AvisoAdopcion(Base):
    __tablename__ = "aviso_adopcion" 
    id = Column(Integer, primary_key=True)
    fecha_ingreso = Column(DateTime, nullable=False)
    comuna_id = Column(Integer, ForeignKey('comuna.id'), nullable=False)
    sector = Column(String(100))
    nombre = Column(String(200), nullable=False)
    email = Column(String(100), nullable=False)
    celular = Column(String(15))
    tipo = Column(Enum('gato', 'perro'), nullable=False)
    cantidad = Column(Integer, nullable=False)
    edad = Column(Integer, nullable=False)
    unidad_medida = Column(Enum('a', 'm'), nullable=False)
    fecha_entrega = Column(DateTime, nullable=False)
    descripcion = Column(Text)

    fotos = relationship('Foto', backref='aviso', lazy=True)
    contactos = relationship('ContactarPor', backref='aviso', lazy=True)

class Foto(Base):
    __tablename__ = "foto"
    id = Column(Integer, primary_key=True)
    ruta_archivo = Column(String(300), nullable=False)
    nombre_archivo = Column(String(300), nullable=False)
    aviso_id = Column(Integer, ForeignKey('aviso_adopcion.id'), nullable=False)

class ContactarPor(Base):
    __tablename__ = "contactar_por"
    id = Column(Integer, primary_key=True)
    nombre = Column(Enum('whatsapp', 'telegram', 'X', 'instagram', 'tiktok', 'otra'), nullable=False)
    identificador = Column(String(150), nullable=False)
    aviso_id = Column(Integer, ForeignKey('aviso_adopcion.id'), nullable=False)

class Comentario(Base):
    __tablename__ = "comentario"
    id = Column(Integer, primary_key=True)
    nombre = Column(String(80), nullable=False)
    texto = Column(String(300), nullable=False)
    fecha = Column(DateTime, nullable=False)
    aviso_id = Column(Integer, ForeignKey('aviso_adopcion.id'), nullable=False)

    aviso = relationship('AvisoAdopcion', backref='comentarios')




#--DATABASE FUNCTIONS--

def create_adoption(
    region_id, comuna_id, sector_val,  
        nombre_pub, email_val, telefono_val,
        tipo_val, cantidad_val, edad_val, unidad_val,
        fecha_entrega_val,
        descripcion,
        contactos, lista_fotos):
    
    session = SessionLocal()
    try:
        # 1) Crear el aviso principal
        aviso = AvisoAdopcion(
            fecha_ingreso   = datetime.now(),
            comuna_id       = comuna_id,
            sector          = sector_val,
            nombre          = nombre_pub,
            email           = email_val,
            celular         = telefono_val,
            tipo            = tipo_val,
            cantidad        = cantidad_val,
            edad            = edad_val,
            unidad_medida   = unidad_val,
            fecha_entrega   = fecha_entrega_val,
            descripcion     = descripcion
        )

        # 2) Asociar métodos de contacto
        for medio, dato in contactos:
            aviso.contactos.append(
                ContactarPor(nombre=medio, identificador=dato)
            )

        # 3) Asociar fotos
        for filename in lista_fotos:
            aviso.fotos.append(
                Foto(ruta_archivo=f"uploads/{filename}", nombre_archivo=filename)
            )

        # 4) Persistir todo en una sola transacción
        session.add(aviso)
        session.commit()
        print("Insertado anuncio", aviso.id) 
        return aviso.id

    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def get_last_adoptions(limit=5):
    session = SessionLocal()
    try:
        # Trae los últimos avisos con su comuna y primera foto
        avisos = (
            session.query(AvisoAdopcion)
            .options(
                joinedload(AvisoAdopcion.comuna),
                joinedload(AvisoAdopcion.fotos)
            )
            .order_by(desc(AvisoAdopcion.fecha_ingreso))
            .limit(limit)
            .all()
        )
        return avisos
    finally:
        session.close()


def get_adoptions_paginated(page=1, page_size=5):
    session = SessionLocal()
    try:
        query = (
            session.query(AvisoAdopcion)
            .options(
                joinedload(AvisoAdopcion.comuna),
                joinedload(AvisoAdopcion.fotos),
                joinedload(AvisoAdopcion.contactos)   # 👈 aquí está la clave
            )
            .order_by(desc(AvisoAdopcion.fecha_ingreso))
        )
        total = query.count()
        avisos = query.offset((page - 1) * page_size).limit(page_size).all()
        return avisos, total
    finally:
        session.close()


def get_adoption_by_id(aviso_id):
    session = SessionLocal()
    try:
        aviso = (
            session.query(AvisoAdopcion)
            .options(
                joinedload(AvisoAdopcion.comuna),
                joinedload(AvisoAdopcion.fotos),
                joinedload(AvisoAdopcion.contactos)
            )
            .filter(AvisoAdopcion.id == aviso_id)
            .first()
        )
        return aviso
    finally:
        session.close()


def get_comments_by_aviso(aviso_id):
    session = SessionLocal()
    try:
        comentarios = (
            session.query(Comentario)
            .filter(Comentario.aviso_id == aviso_id)
            .order_by(desc(Comentario.fecha))
            .all()
        )
        return comentarios
    finally:
        session.close()

def insert_comment(aviso_id, nombre, texto):
    session = SessionLocal()
    try:
        nuevo = Comentario(
            nombre = nombre,
            texto = texto,
            fecha = datetime.now(),
            aviso_id = aviso_id
        )
        session.add(nuevo)
        session.commit()
        return nuevo.id
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()


def get_adoptions_grouped_by_day():
    session = SessionLocal()
    try:
        resultados = (
            session.query(
                func.date(AvisoAdopcion.fecha_ingreso).label("fecha"),
                func.count().label("cantidad")
            )
            .group_by(func.date(AvisoAdopcion.fecha_ingreso))
            .order_by(func.date(AvisoAdopcion.fecha_ingreso))
            .all()
        )
        return [{"fecha": r.fecha.strftime("%Y-%m-%d"), "cantidad": r.cantidad} for r in resultados]
    finally:
        session.close()


def get_adoptions_grouped_by_type():
    session = SessionLocal()
    try:
        resultados = (
            session.query(
                AvisoAdopcion.tipo,
                func.count().label("cantidad")
            )
            .group_by(AvisoAdopcion.tipo)
            .all()
        )
        return [{"tipo": r.tipo, "cantidad": r.cantidad} for r in resultados]
    finally:
        session.close()


def get_adoptions_grouped_by_month_and_type():
    session = SessionLocal()
    try:
        resultados = (
            session.query(
                func.date_format(AvisoAdopcion.fecha_ingreso, "%Y-%m").label("mes"),
                AvisoAdopcion.tipo,
                func.count().label("cantidad")
            )
            .group_by("mes", AvisoAdopcion.tipo)
            .order_by("mes")
            .all()
        )

        agrupado = defaultdict(lambda: {"gatos": 0, "perros": 0})
        for r in resultados:
            if r.tipo == "gato":
                agrupado[r.mes]["gatos"] = r.cantidad
            elif r.tipo == "perro":
                agrupado[r.mes]["perros"] = r.cantidad

        return [{"mes": m, "gatos": v["gatos"], "perros": v["perros"]} for m, v in sorted(agrupado.items())]
    finally:
        session.close()
