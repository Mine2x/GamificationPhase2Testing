import { AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import CustomSpinner from "./customspinner";

export default function ServerImage({
  filename,
  dir,
  alt,
  className,
  refreshTrigger,
  onClick,
}: {
  filename: string;
  dir: string;
  alt: string;
  className?: string;
  refreshTrigger?: number;
  onClick?: () => void;
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!filename) return;

    setLoading(true);
    setError(false);
    setImageUrl(null);

    const fetchImageUrl = async () => {
      try {
        // Add refresh trigger to URL to force cache miss
        const cacheBuster = refreshTrigger ? `&_t=${refreshTrigger}` : "";
        const response = await fetch(
          `/api/assets/listOne?filename=${filename}&dir=${dir}${cacheBuster}`
        );

        if (response.ok) {
          const data = await response.json();
          if (data && data.url) {
            // This URL includes the content hash as v={hash}
            // Also add refresh trigger to ensure we bypass browser cache
            setImageUrl(`${data.url}`);
          } else {
            console.error("Invalid image data:", data);
            setError(true);
          }
        } else {
          console.error("Error fetching image:", await response.text());
          setError(true);
        }
      } catch (err) {
        console.error("Error loading image:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchImageUrl();
  }, [filename, dir, refreshTrigger]); // IMPORTANT: Include refreshTrigger in dependencies

  if (loading) return <CustomSpinner className="text-[var(--foreground)]" />;
  if (error)
    return (
      <AlertCircle
        className={className} // use the filename string as a CSS class
        aria-label={`Error in retrieving image`}
        role="img"
      />
    );

  // Use the refreshTrigger in the key to force React to recreate the element
  return (
    <img
      src={imageUrl || ""}
      alt={alt}
      className={className}
      key={`${filename}-${refreshTrigger || "default"}`}
      onClick={onClick}
    />
  );
}
