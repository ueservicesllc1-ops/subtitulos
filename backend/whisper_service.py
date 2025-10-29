"""
Servicio de Whisper Local - 100% Gratis y Offline
Lee videos directamente desde el disco duro sin subirlos
"""

import whisper
import sys
import json
from pathlib import Path

# Configurar UTF-8 para salida
if sys.stdout.encoding != 'utf-8':
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr.encoding != 'utf-8':
    sys.stderr.reconfigure(encoding='utf-8')

def format_timestamp(seconds):
    """Convierte segundos a formato SRT (HH:MM:SS,mmm)"""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    ms = int((seconds % 1) * 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{ms:03d}"

def split_text_by_words(text, max_words):
    """Divide un texto en bloques de máximo N palabras"""
    words = text.split()
    chunks = []
    current_chunk = []
    
    for word in words:
        current_chunk.append(word)
        if len(current_chunk) >= max_words:
            chunks.append(' '.join(current_chunk))
            current_chunk = []
    
    if current_chunk:
        chunks.append(' '.join(current_chunk))
    
    return chunks

def generate_subtitles(video_path, model_size='base', language=None, max_words=10):
    """
    Genera subtítulos usando Whisper local
    
    Args:
        video_path: Ruta del video en el disco duro
        model_size: tiny, base, small, medium, large (más grande = más preciso pero más lento)
        language: Código de idioma (es, en, fr, etc.) o None para auto-detectar
        max_words: Máximo de palabras por subtítulo (default: 10)
    
    Returns:
        JSON con subtítulos y metadatos
    """
    try:
        print(f"🎤 Cargando modelo Whisper '{model_size}'...", file=sys.stderr)
        model = whisper.load_model(model_size)
        
        print(f"🎥 Transcribiendo: {video_path}", file=sys.stderr)
        
        # Opciones de transcripción
        options = {
            "task": "transcribe",
            "verbose": False,
            "fp16": False  # Evitar advertencias en CPU
        }
        
        if language:
            options["language"] = language
        
        # Transcribir el video (Whisper extrae el audio automáticamente)
        import warnings
        warnings.filterwarnings("ignore")  # Suprimir advertencias
        result = model.transcribe(video_path, **options)
        
        # Convertir a formato de subtítulos y dividir por palabras
        subtitles = []
        subtitle_id = 1
        
        for segment in result['segments']:
            text = segment['text'].strip()
            words = text.split()
            
            # Dividir SIEMPRE que tenga más palabras que el máximo
            chunks = split_text_by_words(text, max_words)
            duration = segment['end'] - segment['start']
            time_per_chunk = duration / len(chunks)
            
            for i, chunk in enumerate(chunks):
                # Calcular tiempo por palabra para efecto karaoke
                chunk_words = chunk.split()
                word_duration = time_per_chunk / len(chunk_words)
                words_with_timing = []
                
                for j, word in enumerate(chunk_words):
                    words_with_timing.append({
                        "word": word,
                        "start": segment['start'] + (i * time_per_chunk) + (j * word_duration),
                        "end": segment['start'] + (i * time_per_chunk) + ((j + 1) * word_duration)
                    })
                
                subtitle = {
                    "id": subtitle_id,
                    "start": segment['start'] + (i * time_per_chunk),
                    "end": segment['start'] + ((i + 1) * time_per_chunk),
                    "text": chunk,
                    "words": words_with_timing,  # Para efecto karaoke
                    "style": {
                        "fontSize": 24,
                        "color": "#FFFFFF",
                        "fontFamily": "Arial",
                        "backgroundColor": "rgba(0, 0, 0, 0.5)",
                        "position": "bottom"
                    }
                }
                subtitles.append(subtitle)
                subtitle_id += 1
        
        # Generar formato SRT también
        srt_content = ""
        for sub in subtitles:
            srt_content += f"{sub['id']}\n"
            srt_content += f"{format_timestamp(sub['start'])} --> {format_timestamp(sub['end'])}\n"
            srt_content += f"{sub['text']}\n\n"
        
        output = {
            "success": True,
            "subtitles": subtitles,
            "srt": srt_content,
            "language": result.get('language', 'unknown'),
            "duration": result.get('duration', 0),
            "total_segments": len(subtitles),
            "model": model_size
        }
        
        print(f"✅ Generados {len(subtitles)} subtítulos", file=sys.stderr)
        
        # Imprimir SOLO el JSON al stdout con UTF-8
        json_output = json.dumps(output, ensure_ascii=False, indent=None)
        sys.stdout.write(json_output)
        sys.stdout.flush()
        
    except Exception as e:
        error_output = {
            "success": False,
            "error": str(e),
            "message": f"Error procesando video: {str(e)}"
        }
        print(json.dumps(error_output), file=sys.stderr)
        sys.exit(1)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({
            "success": False,
            "error": "No se proporcionó ruta del video",
            "usage": "python whisper_service.py <video_path> [model_size] [language]"
        }))
        sys.exit(1)
    
    video_path = sys.argv[1]
    model_size = sys.argv[2] if len(sys.argv) > 2 else "base"
    language = sys.argv[3] if len(sys.argv) > 3 else None
    max_words = int(sys.argv[4]) if len(sys.argv) > 4 else 10
    
    # Verificar que el archivo existe
    if not Path(video_path).exists():
        print(json.dumps({
            "success": False,
            "error": f"Archivo no encontrado: {video_path}"
        }))
        sys.exit(1)
    
    generate_subtitles(video_path, model_size, language, max_words)

