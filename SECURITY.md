# 🔒 Guía de Seguridad - Video Copilot

## ⚠️ IMPORTANTE: Manejo de API Keys

### ❌ NUNCA Hagas Esto:
- Compartir tu API key de OpenAI públicamente
- Subir archivos `.env` a repositorios públicos
- Incluir API keys en código fuente
- Compartir API keys en chats, emails o mensajes

### ✅ SIEMPRE Haz Esto:
- Mantén tu API key en archivos `.env` (que están en `.gitignore`)
- Revoca inmediatamente cualquier key expuesta
- Genera nuevas keys regularmente
- Usa variables de entorno en producción

## 🚨 Si Tu API Key Fue Expuesta

**ACCIÓN INMEDIATA:**

1. **Revocar la Key**
   - Ve a https://platform.openai.com/api-keys
   - Encuentra tu key expuesta
   - Haz clic en "Revoke" o elimínala

2. **Generar Nueva Key**
   - Clic en "Create new secret key"
   - Copia la nueva key (solo se muestra una vez)
   - Actualiza tu archivo `backend/.env`

3. **Verificar Uso**
   - Revisa tu dashboard de OpenAI
   - Verifica si hay uso no autorizado
   - Configura límites de gasto si es necesario

## 🔐 Mejores Prácticas

### Para Desarrollo

```bash
# backend/.env (NUNCA compartir este archivo)
OPENAI_API_KEY=sk-proj-...tu_key_real...
```

### Para Producción

```bash
# Usar variables de entorno del sistema o servicio
export OPENAI_API_KEY="sk-proj-..."

# O usar servicios de gestión de secretos:
# - AWS Secrets Manager
# - Azure Key Vault  
# - Google Cloud Secret Manager
# - HashiCorp Vault
```

### Límites de Gasto

Configura límites en tu cuenta de OpenAI:
1. Ve a https://platform.openai.com/account/billing/limits
2. Establece "Monthly budget" y "Email alerts"
3. Considera usar "Usage limits" por modelo

## 🛡️ Seguridad de la Aplicación

### Backend

1. **CORS**: Ya configurado para solo permitir el frontend
2. **Validación**: Validación de tipos de archivo y tamaños
3. **Sanitización**: Limpieza de nombres de archivo
4. **Rate Limiting**: Considera agregar en producción

### Frontend

1. **No guardes API keys en el cliente**
2. **Valida archivos antes de subir**
3. **Usa HTTPS en producción**

### Archivos Subidos

```javascript
// Ya implementado en el backend:
- Validación de extensiones permitidas
- Límite de tamaño (500MB por defecto)
- Nombres únicos con UUID
- Almacenamiento temporal con limpieza
```

## 📊 Monitoreo

### Uso de OpenAI API

```bash
# Verifica tu uso en:
https://platform.openai.com/usage
```

### Logs del Backend

```bash
# Revisa logs regularmente
cd backend
npm run dev

# Los logs muestran:
# - Uploads
# - Llamadas a API
# - Errores
# - Procesamiento
```

## 🔍 Checklist de Seguridad

Antes de usar en producción:

- [ ] API key configurada y segura
- [ ] Archivos `.env` en `.gitignore`
- [ ] CORS configurado correctamente
- [ ] HTTPS habilitado
- [ ] Rate limiting implementado
- [ ] Monitoreo de uso configurado
- [ ] Límites de gasto establecidos
- [ ] Backups configurados
- [ ] Logs de seguridad habilitados
- [ ] Autenticación de usuarios (si es público)

## 📝 Reporte de Vulnerabilidades

Si encuentras una vulnerabilidad de seguridad:

1. **NO** la publiques públicamente
2. Reporta en privado
3. Proporciona detalles sobre cómo reproducirla
4. Espera respuesta antes de divulgar

## 🔗 Recursos Adicionales

- [OpenAI API Best Practices](https://platform.openai.com/docs/guides/production-best-practices)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)

## ⚡ Acción Requerida Para Ti

**Tu API key fue expuesta en este chat. Sigue estos pasos AHORA:**

1. ✅ Ve a https://platform.openai.com/api-keys
2. ✅ Revoca la key: `sk-proj-xhBNMbJK1dGi5M2yRds7Gt9D...`
3. ✅ Genera una nueva key
4. ✅ Actualiza `backend/.env` con la nueva key
5. ✅ Configura límites de gasto
6. ✅ Habilita alertas de uso

---

**La seguridad es responsabilidad de todos. Mantén tus credenciales seguras. 🔒**

