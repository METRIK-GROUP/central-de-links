# Build do CSS da Central de Links (Ed. 9)

A `central-links.html` usa classes utilitárias do Tailwind. Em vez do script de CDN
(pesado e não recomendado em produção), o CSS é compilado só com as classes usadas.

Sempre que mudar classes na `central-links.html`, rode a partir desta pasta:

```bash
npx -y tailwindcss@3.4.17 -c tailwind.config.cjs -i tw-input.css -o ../central-links.tw.css --minify
```

Os estilos próprios (prompts, acordeões, ao vivo etc.) ficam em `../central-links.css`,
e a base visual compartilhada em `../central.css`.

## Hub da raiz

`/index.html` é cópia idêntica de `ed9/index.html` (todos os caminhos são absolutos). Ao mudar um, copie para o outro:

```bash
cp ed9/index.html index.html && diff -q index.html ed9/index.html
```
