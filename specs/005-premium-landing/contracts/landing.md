# Landing UI Contract

- `/` presents search, image-led categories, featured and additional services, auctions where available, and a seller entry point.
- Search uses GET and preserves `q`; category navigation preserves its URL parameter; sorting uses the existing `sort` parameter.
- Service title links retain their existing accessible names and routes.
- The seller entry opens listing publication; signed-out visitors may select a workspace profile first.
- The homepage does not change the public catalog API or listing storage model.
