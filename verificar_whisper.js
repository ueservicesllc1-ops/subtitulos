/**
 * Script para verificar e instalar Whisper automáticamente
 */

import { spawn } from 'child_process';
import { promisify } from 'util';
import { exec } from 'child_process';

const execPromise = promisify(exec);

// Colores para consola
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  bright: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function checkPython() {
  try {
    const { stdout } = await execPromise('python --version');
    const version = stdout.trim();
    log(`✅ Python instalado: ${version}`, 'green');
    return true;
  } catch (error) {
    log('❌ Python NO está instalado', 'red');
    log('', 'reset');
    log('Por favor instala Python 3.8+ desde:', 'yellow');
    log('https://www.python.org/downloads/', 'cyan');
    log('', 'reset');
    log('IMPORTANTE: Marca "Add Python to PATH" durante la instalación', 'yellow');
    return false;
  }
}

async function checkWhisper() {
  return new Promise((resolve) => {
    const python = spawn('python', ['-c', 'import whisper; print("OK")']);
    
    let output = '';
    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.on('close', (code) => {
      if (code === 0 && output.includes('OK')) {
        log('✅ Whisper ya está instalado', 'green');
        resolve(true);
      } else {
        log('⚠️  Whisper NO está instalado', 'yellow');
        resolve(false);
      }
    });
  });
}

async function installWhisper() {
  log('', 'reset');
  log('═══════════════════════════════════════', 'cyan');
  log('  INSTALANDO WHISPER AUTOMÁTICAMENTE', 'bright');
  log('═══════════════════════════════════════', 'cyan');
  log('', 'reset');
  log('Esto puede tomar 2-5 minutos...', 'yellow');
  log('', 'reset');

  return new Promise((resolve, reject) => {
    const pip = spawn('pip', ['install', 'openai-whisper']);

    pip.stdout.on('data', (data) => {
      process.stdout.write(data);
    });

    pip.stderr.on('data', (data) => {
      process.stderr.write(data);
    });

    pip.on('close', (code) => {
      log('', 'reset');
      if (code === 0) {
        log('✅ Whisper instalado correctamente', 'green');
        log('', 'reset');
        resolve(true);
      } else {
        log('❌ Error instalando Whisper', 'red');
        log('', 'reset');
        log('Intenta manualmente: pip install openai-whisper', 'yellow');
        reject(new Error('Error instalando Whisper'));
      }
    });
  });
}

async function checkFFmpeg() {
  try {
    await execPromise('ffmpeg -version');
    log('✅ FFmpeg instalado', 'green');
    return true;
  } catch (error) {
    log('⚠️  FFmpeg NO está instalado', 'yellow');
    log('', 'reset');
    log('Whisper necesita FFmpeg para procesar el audio', 'yellow');
    log('', 'reset');
    log('Descárgalo desde: https://ffmpeg.org/download.html', 'cyan');
    log('O instala con Chocolatey: choco install ffmpeg', 'cyan');
    return false;
  }
}

async function main() {
  console.clear();
  log('', 'reset');
  log('═══════════════════════════════════════════════', 'cyan');
  log('   VERIFICADOR DE WHISPER LOCAL', 'bright');
  log('   Generador de Subtítulos Gratis & Offline', 'cyan');
  log('═══════════════════════════════════════════════', 'cyan');
  log('', 'reset');

  // Verificar Python
  const pythonInstalled = await checkPython();
  if (!pythonInstalled) {
    process.exit(1);
  }

  // Verificar FFmpeg
  await checkFFmpeg();
  log('', 'reset');

  // Verificar Whisper
  const whisperInstalled = await checkWhisper();
  
  if (!whisperInstalled) {
    log('', 'reset');
    log('¿Quieres instalar Whisper ahora? (Y/n)', 'yellow');
    
    // En modo automático, instalar directamente
    try {
      await installWhisper();
      log('═══════════════════════════════════════', 'green');
      log('  ¡INSTALACIÓN COMPLETADA!', 'bright');
      log('═══════════════════════════════════════', 'green');
      log('', 'reset');
      log('Whisper está listo para usar en tu editor', 'green');
      log('', 'reset');
      log('Modelos disponibles:', 'cyan');
      log('  • tiny   (~39 MB)  - Muy rápido', 'reset');
      log('  • base   (~74 MB)  - RECOMENDADO', 'green');
      log('  • small  (~244 MB) - Alta calidad', 'reset');
      log('  • medium (~769 MB) - Excelente', 'reset');
      log('  • large  (~1550 MB)- Máxima calidad', 'reset');
      log('', 'reset');
      log('La primera vez que uses cada modelo, se descargará automáticamente.', 'yellow');
      log('', 'reset');
    } catch (error) {
      process.exit(1);
    }
  } else {
    log('', 'reset');
    log('═══════════════════════════════════════', 'green');
    log('  TODO LISTO - WHISPER DISPONIBLE', 'bright');
    log('═══════════════════════════════════════', 'green');
    log('', 'reset');
    log('Whisper local está instalado y listo para usar', 'green');
    log('', 'reset');
  }

  log('Próximos pasos:', 'cyan');
  log('  1. Abre http://localhost:3000/editor', 'reset');
  log('  2. Carga tu video desde el disco', 'reset');
  log('  3. Click "Generar Subtítulos IA"', 'reset');
  log('  4. Selecciona "Whisper Local"', 'reset');
  log('  5. ¡Disfruta de subtítulos gratis!', 'reset');
  log('', 'reset');
}

main().catch(console.error);

