# Videos Directory

Store your video files here. They will be accessible at `/videos/*` in your app.

## Usage

```tsx
// Example usage
<video 
  autoPlay 
  loop 
  muted 
  playsInline
  className="w-full h-auto"
>
  <source src="/videos/demo.mp4" type="video/mp4" />
  <source src="/videos/demo.webm" type="video/webm" />
  Your browser does not support the video tag.
</video>
```

## Best Practices

- Provide multiple formats (MP4 and WebM) for browser compatibility
- Compress videos before uploading (use tools like HandBrake)
- Keep file sizes reasonable (under 10MB for web)
- Use descriptive filenames
- Consider hosting large videos on CDN or video platforms (YouTube, Vimeo)
