import React from 'react';
import { HomeProject } from '../../../common/constants';
import { PROJECT_WIDTH, SMALL_PROJECT_WIDTH, smallProjectImage } from '../../../common/small-images';
import './index.scss';

interface ProjectImageProps {
    project: HomeProject;
    className?: string;
    // How wide it's drawn (an <img>'s `sizes`), so the browser can take the small copy when that's sharp enough on its screen
    sizes: string;
    // In sight as the page opens, so it loads ahead of the rest rather than waiting its turn
    eager?: boolean;
}

/** A project's screenshot, or a monogram tile in the hue when it has none. Never an empty image. */
export const ProjectImage = ({ project, className = '', sizes, eager = false }: ProjectImageProps) => {
    if (!project.image)
        return (
            <span className={`project-image project-image--monogram ${className}`} aria-hidden>
                <span>{project.title.replace(/[^A-Za-z0-9]/g, '').slice(0, 5)}</span>
            </span>
        );
    const small = smallProjectImage(project.image);
    return (
        <img
            className={`project-image ${className}`}
            srcSet={small && `${small} ${SMALL_PROJECT_WIDTH}w, ${project.image} ${PROJECT_WIDTH}w`}
            sizes={small && sizes}
            src={project.image}
            alt=''
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : undefined}
            decoding='async'
        />
    );
};
