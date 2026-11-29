import React, { useEffect, useState } from 'react';

interface MemberAvatarProps {
  src?: string | null;
  name?: string | null;
  className?: string;
  fallbackClassName?: string;
}

export const MemberAvatar: React.FC<MemberAvatarProps> = ({
  src,
  name,
  className = 'w-8 h-8 rounded-full object-cover',
  fallbackClassName = 'w-8 h-8 rounded-full bg-zen-matcha text-white text-xs font-semibold flex items-center justify-center',
}) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const initial = (name || 'M').trim().charAt(0).toUpperCase() || 'M';

  if (!src || hasError) {
    return (
      <div className={fallbackClassName} aria-label={name || 'Member'}>
        {initial}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name || 'Member'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
