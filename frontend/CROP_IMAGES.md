# Crop images

The admin dashboard attaches `/crops/<name>.jpg` to every tender, served from `frontend/public/crops/`.
The files there now are generated **placeholders**. To use real photos, save a JPG over each file with the
same name (about 1200x900 works well). No code change is needed.

| Crop | File | Suggested free-licence photo (Unsplash) |
|---|---|---|
| Cabbage | cabbage.jpg | https://unsplash.com/photos/pile-of-green-cabbages-mFoOiQPg0Kk |
| Carrots | carrots.jpg | https://unsplash.com/photos/a-pile-of-carrots-h3ts_vXJFeI |
| Chillies | chillies.jpg | https://unsplash.com/photos/red-chili-lot-on-ground-Ia40W5jhINA |
| Coriander | coriander.jpg | https://unsplash.com/photos/fresh-cilantro-leaves-with-a-soft-green-background-hx_vvcIiRzw |
| Garlic | garlic.jpg | https://unsplash.com/photos/assorted-garlics-vZGZlw0r-o8 |
| Gherkins | gherkins.jpg | https://unsplash.com/photos/cucumber-lot-2GiRcLP_jkI (cucumbers: closest crop) |
| Green Maize | green-maize.jpg | https://unsplash.com/photos/corn-field-in-selective-photography-T9lKlrW1zoU (check it looks right) |
| Potatoes | potatoes.jpg | https://unsplash.com/photos/484GsKrL5r8 |
| Rosemary | rosemary.jpg | https://unsplash.com/photos/a-sprig-of-rosemary-on-a-black-surface-F3qR07AC3ek |
| White Beans | white-beans.jpg | https://unsplash.com/photos/white-beans-on-gray-scraper-rZzRWBM7-zw (check it looks right) |
| Sweet Corn | sweet-corn.jpg | https://unsplash.com/photos/a-pile-of-fresh-corn-on-the-cob-wxl-rzPyLdI |

`fallback.jpg` is shown whenever a tender's image is missing or fails to load.
Unsplash licence: free to use; check each photo page before publishing.
