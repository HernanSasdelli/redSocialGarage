export interface Publicacion {
    _id: string; 
    titulo: string;
    descripcion:string;
    imagen?:string;
    fecha: string;
    autor: Autor;
    meGusta: MeGusta[];
    cantidadMeGusta: number;
    cantidadComentarios: number;
    cantidadGuardados: number;
    cantidadCompartidos: number;
    comentarios?: Comentarios[];
    guardada?: boolean;
}



export interface Autor 
{
    _id: string;
    usuario: string;
    foto: string;
    nombre: string;
    apellido: string;
}

export interface MeGusta{
    usuario: string;
    fecha: string;
}

export interface Resultado {
    publicaciones: Publicacion[];
    total: number;
}
export interface Comentarios
{
    _id: string;
    autor: Autor;
    texto: string;
    fecha: string;
    publicacion: string;
    modificado: boolean;
}
export interface ResultadoComentarios {
    comentarios: Comentarios[];
    total: number;
}



export interface Compartida {
    _id: string;
    publicacion: Publicacion;
    enviadoPor: Autor;
    fecha: string;
}

export interface ResultadoCompartidas {
    compartidas: Compartida[];
    total: number;
}

export interface ResultadoUsuarios {
    usuarios: Autor[];
    total: number;
}