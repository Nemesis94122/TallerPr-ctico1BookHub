Preguntas de reflexión
1. ¿Qué diferencias encontró entre utilizar zero-shot, one-shot y few-shot prompting? Entre menos shots, la IA se toma más licencias en cuanto a detalles, funcionalidad 
y demás elementos del proyecto.

2. ¿Por qué es importante definir la estructura y las reglas del dataset antes de generarlo con IA?
Para que funcione como nosotros lo esperamos, por ejemplo, que pueda ser convertido con JSON.parse(); si no, la IA lo genera como se le da la gana.

3. ¿Qué errores detectó la validación programática que no habías identificado manualmente?
ALgunos errores de sintaxis y estructura

4. ¿Qué ventajas ofrece separar los datos, la lógica JavaScript y la presentación HTML/CSS?
  Hace que el código sea más fácil de seguir y facilita la identificación de errores
  
5. ¿Qué limitaciones tiene localStorage frente a una base de datos real?
Frente a una base de datos real, localStorage es un almacén clave-valor básico en el navegador con poca capacidad, 
sin consultas avanzadas y sin garantías de seguridad o sincronización entre dispositivos.

6. ¿Qué cambios realizarías para convertir el prototipo en una aplicación lista para producción?
La conexión a una base de datos real, links funcionales a plataformas de pago y sincronía con servidores en tiempo real
