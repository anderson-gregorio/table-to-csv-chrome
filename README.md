# Table to CSV

Extensão Chrome (Manifest V3). Clique no ícone, clique em qualquer linha/célula de uma tabela, e o CSV é baixado.

## Testar no Chrome
1. Abra `chrome://extensions`.
2. Ative **Modo do desenvolvedor** (canto superior direito).
3. Clique **Carregar sem compactação** e escolha esta pasta.
4. (Opcional) Fixe a extensão pelo ícone de quebra-cabeça.
5. Abra uma página com tabela. Para teste local: abra `teste.html`
   (se usar `file://`, ative **Permitir acesso a URLs de arquivo** nos detalhes da extensão).
6. Clique no ícone da extensão. Cursor vira cruz; a tabela sob o mouse ganha contorno vermelho.
7. Clique em uma célula ou linha. O download `tabela-<data>.csv` dispara.
8. `Esc` ou novo clique no ícone cancela.

Após editar o código, clique no botão de recarregar do cartão da extensão em `chrome://extensions`.

## Scripts (Python 3, sem dependências)
- `scripts/gerar_icones.py`: gera `icons/16.png`, `icons/48.png` e `icons/128.png`.
  ```
  python3 scripts/gerar_icones.py
  ```
- `scripts/empacotar.py`: gera `dist/table-to-csv-<versao>.zip` para enviar à Chrome Web Store.
  Inclui só `manifest.json`, `background.js`, `content.js` e `icons/`.
  A versão vem do campo `version` do `manifest.json`.
  ```
  python3 scripts/empacotar.py
  ```

Para publicar uma nova versão: aumente `version` no `manifest.json` e rode `empacotar.py`.

## Limitações
- Não funciona em `chrome://`, Chrome Web Store e PDFs.
- Tabelas dentro de iframes não são detectadas.
- Com tabelas aninhadas, exporta a mais interna sob o clique.
