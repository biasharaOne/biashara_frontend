import * as React from 'react';
import { useUploadProductImage } from '@/hooks/useProducts';
import { ProductImage, EntityId } from '@/api/inventory/products';
import { Button } from '@/components/ui/button';
import { Loader2, ImagePlus, X } from 'lucide-react';

interface ProductImageUploadProps {
  productId?: EntityId;
  existingImages?: ProductImage[];
  pendingImages?: File[];
  onPendingImagesChange?: (files: File[]) => void;
}

export function ProductImageUpload({ 
  productId, 
  existingImages = [], 
  pendingImages = [], 
  onPendingImagesChange 
}: ProductImageUploadProps) {
  const [images, setImages] = React.useState<ProductImage[]>(existingImages);
  const uploadMutation = useUploadProductImage();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    setImages(existingImages);
  }, [existingImages]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // If we have a productId, we can upload immediately
    if (productId) {
      try {
        const newImage = await uploadMutation.mutateAsync({ productId, file });
        setImages((prev) => [...prev, newImage]);
      } catch (error) {
        console.error('Failed to upload image', error);
      }
    } else {
      // Otherwise, add to pending list
      if (onPendingImagesChange) {
        onPendingImagesChange([...pendingImages, file]);
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removePendingImage = (index: number) => {
    if (onPendingImagesChange) {
      const updated = [...pendingImages];
      updated.splice(index, 1);
      onPendingImagesChange(updated);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">Product Images</h3>
          <p className="text-xs text-muted-foreground mt-1">Upload images to showcase your product</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadMutation.isPending}
        >
          {uploadMutation.isPending ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4 mr-2" />
          )}
          Upload
        </Button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
          multiple={!productId} // Allow multiple local selections if creating
        />
      </div>

      {(images.length > 0 || pendingImages.length > 0) ? (
        <div className="grid grid-cols-3 gap-4">
          {images.map((img) => (
            <div key={img.id} className="relative group rounded-xl border overflow-hidden aspect-square bg-muted/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.url}
                alt={img.alt_text || 'Product image'}
                className="object-cover w-full h-full transition-transform group-hover:scale-105"
              />
            </div>
          ))}
          {pendingImages.map((file, idx) => (
            <div key={`pending-${idx}`} className="relative group rounded-xl border overflow-hidden aspect-square bg-muted/20 opacity-80">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={URL.createObjectURL(file)}
                alt={'Pending product image'}
                className="object-cover w-full h-full transition-transform group-hover:scale-105"
              />
              <button
                type="button"
                onClick={() => removePendingImage(idx)}
                className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 text-center border-2 border-dashed rounded-xl bg-muted/5">
          <ImagePlus className="h-8 w-8 text-muted-foreground mb-3 opacity-20" />
          <p className="text-sm font-medium text-muted-foreground">No images uploaded</p>
        </div>
      )}
    </div>
  );
}
