#!/usr/bin/env python3
"""
Generador de subtítulos con Whisper LOCAL
100% GRATIS - Sin API
"""

import whisper
import sys
import json
from pathlib import Path

def generate_subtitles(audio_path, model_size='base'):
    """
    Genera subtítulos usando Whisper local
    
    Modelos disponibles:
    - tiny: Más rápido, menos preciso (~1GB RAM)
    - base: Balance velocidad/precisión (~1GB RAM)
    - small: Buena precisión (~2GB RAM)
    - medium: Muy buena precisión (~5GB RAM)
    - large: Mejor precisión (~10GB RAM)
    """
    
    print(f"🎤 Cargando modelo Whisper '{model_size}'...", file=sys.stderr)
    model = whisper.load_model(model_size)
    
    print(f"🎵 Transcribiendo: {audio_path}", file=sys.stderr)
    result = model.transcribe(
        audio_path,
        language='es',  # Cambiar según necesites: 'en', 'fr', etc.
        verbose=False
    )
    
    # Convertir a formato similar a la API
    segments = []
    for seg in result['segments']:
        segments.append({
            'id': seg['id'],
            'start': seg['start'],
            'end': seg['end'],
            'text': seg['text'].strip()
        })
    
    output = {
        'language': result['language'],
        'duration': result['segments'][-1]['end'] if result['segments'] else 0,
        'segments': segments,
        'text': result['text']
    }
    
    return output

def convert_to_srt(segments):
    """Convierte segmentos a formato SRT"""
    srt_lines = []
    
    for i, seg in enumerate(segments, 1):
        start_time = format_srt_time(seg['start'])
        end_time = format_srt_time(seg['end'])
        text = seg['text']
        
        srt_lines.append(f"{i}")
        srt_lines.append(f"{start_time} --> {end_time}")
        srt_lines.append(text)
        srt_lines.append("")
    
    return "\n".join(srt_lines)

def format_srt_time(seconds):
    """Formatea tiempo en formato SRT (HH:MM:SS,mmm)"""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    millis = int((seconds % 1) * 1000)
    
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{millis:03d}"

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Uso: python whisper_local.py <audio.mp3> [model_size]")
        sys.exit(1)
    
    audio_path = sys.argv[1]
    model_size = sys.argv[2] if len(sys.argv) > 2 else 'base'
    
    if not Path(audio_path).exists():
        print(f"❌ Error: Archivo no encontrado: {audio_path}", file=sys.stderr)
        sys.exit(1)
    
    try:
        result = generate_subtitles(audio_path, model_size)
        
        # Generar SRT
        srt_content = convert_to_srt(result['segments'])
        result['srt'] = srt_content
        
        # Imprimir resultado como JSON
        print(json.dumps(result, ensure_ascii=False))
        
    except Exception as e:
        print(f"❌ Error: {str(e)}", file=sys.stderr)
        sys.exit(1)

