# Cher's Closet — assets.json edition

This version reads the wardrobe catalog from `assets.json`. You add clothing images to the folders and register each item in that JSON file. You do not need to edit `app.js` whenever you add clothing.

## 1. Run the project

1. Extract the ZIP file.
2. Open the extracted folder in VS Code.
3. Install/enable the **Live Server** extension if needed.
4. Right-click `index.html` and choose **Open with Live Server**.

**Important:** Do not double-click `index.html` to open it as a `file://` URL. Browsers block JavaScript `fetch()` from reading `assets.json` that way. Live Server runs a local web server and allows the app to load the JSON file.

## 2. Folder structure

```text
chers_closet_assets_json/
├── index.html
├── style.css
├── app.js
├── assets.json
└── assets/
    ├── background/
    ├── mannequin/
    ├── tops/
    ├── bottoms/
    ├── dresses/
    ├── shoes/
    └── accessories/
```

## 3. Add a clothing image

Example: add `pink-shirt.png` to `assets/tops/`.

Then open `assets.json` and add an item inside the `"items"` array:

```json
{
  "id": "top-06",
  "name": "Pink Shirt",
  "category": "tops",
  "slot": "upper",
  "image": "assets/tops/pink-shirt.png",
  "emoji": "👚"
}
```

Add a comma after the previous item before inserting a new object. JSON does not allow comments or trailing commas.

### Categories and slots

| Category | Slot | Folder |
|---|---|---|
| `tops` | `upper` | `assets/tops/` |
| `bottoms` | `lower` | `assets/bottoms/` |
| `dresses` | `dress` | `assets/dresses/` |
| `shoes` | `shoes` | `assets/shoes/` |
| `accessories` | `accessory` | `assets/accessories/` |

Use a unique `id` for every item. `image` is the path relative to `index.html`. If you leave `image` empty, the app displays the emoji placeholder.

## 4. Add the mannequin and background

In `assets.json`, set the `mannequin` and `background` fields to the relative paths of your files:

```json
{
  "mannequin": "assets/mannequin/my-mannequin.png",
  "background": "assets/background/closet-background.jpg",
  "items": [
    ...
  ]
}
```

The mannequin and clothing overlays should ideally be transparent PNGs with the same canvas dimensions and matching alignment. For example, if the mannequin canvas is 600 × 900 pixels, prepare each clothing overlay on a 600 × 900 transparent canvas too.

The background can be JPG, PNG, or WebP. Keep it reasonably optimized so the page loads quickly.

## 5. Example complete assets.json item

```json
{
  "id": "bottom-06",
  "name": "Blue Jeans",
  "category": "bottoms",
  "slot": "lower",
  "image": "assets/bottoms/blue-jeans.png",
  "emoji": "👖"
}
```

## 6. How the app behaves

- Upper and lower sliders move independently.
- Selecting a top does not remove the selected bottom, and vice versa.
- Selecting a dress clears the upper/lower pair.
- Selecting a top or bottom clears the dress.
- Shoes and accessories can be selected independently.
- Clothing images are layered in the outfit preview.
- Items without an image use emoji placeholders.
- Saved looks are stored in the browser's LocalStorage on that device/browser.
- The app does not automatically scan folders. Add each new image to a folder and register it in `assets.json`, then refresh the page.

## 7. Editing tips

- Keep filenames simple: lowercase letters, numbers, and hyphens.
- Avoid spaces and special characters in filenames.
- After editing `assets.json`, save it and refresh the browser.
- If an image does not appear, check the spelling and capitalization of its path.
- If the catalog does not load, check that `assets.json` is beside `index.html` and that Live Server is running.
