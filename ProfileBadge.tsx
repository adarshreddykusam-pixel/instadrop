import React from 'react';
import { Instagram, ExternalLink } from 'lucide-react';
import { USER_HANDLE, USER_INSTAGRAM_URL } from '../constants.ts';

const ProfileBadge: React.FC = () => {
  return (
    <a 
      href={USER_INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full text-white font-medium shadow-lg hover:shadow-pink-500/30 transition-all transform hover:scale-105 group"
    >
      <Instagram size={18} />
      <span>{USER_HANDLE}</span>
      <ExternalLink size={14} className="opacity-0 group-hover:opacity-100 transition-opacity -ml-1 group-hover:ml-0" />
    </a>
  );
};

export default ProfileBadge;