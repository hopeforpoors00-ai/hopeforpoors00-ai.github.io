# Hope for Poors

Live site: https://hopeforpoors00-ai.github.io/

## Edit Events & Gallery

Open `content/events-gallery.json`, edit it, and commit to `main`. GitHub Pages publishes the change automatically. Keep valid JSON (double quotes, no trailing commas).

- `events`: add an entry with `month`, `year`, `title` and `description`. An optional `link` and `linkText` change its volunteer button.
- `eventPhotos`: add photos from your own events. Upload the image under `assets/img/photos/` first. Each entry has `image`, `caption`, and optional `alt` and `fullImage`.
- `photos`: add gallery entries using the same image fields and a `category` of `education`, `food`, `health`, `environment`, or `community`. List order controls display order.

Example entry for the eventPhotos array, after uploading your photo:

```json
{"image": "/assets/img/photos/your-event.jpg", "caption": "Describe the event here", "alt": "Describe the photograph here"}
```
