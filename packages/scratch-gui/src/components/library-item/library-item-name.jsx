import React, {useLayoutEffect, useRef, useState} from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import styles from './library-item.css';

const LibraryItemName = ({name}) => {
    const container = useRef(null);
    const measure = useRef(null);
    const [wrapped, setWrapped] = useState(false);
    useLayoutEffect(() => {
        let active = true;
        const update = () => {
            if (active) setWrapped(measure.current.scrollWidth > container.current.clientWidth);
        };
        update();
        const observer = new ResizeObserver(update);
        observer.observe(container.current);
        observer.observe(measure.current);
        document.fonts.ready.then(update);
        return () => {
            active = false;
            observer.disconnect();
        };
    }, [name]);
    return (
        <span
            className={classNames(styles.libraryItemName, {[styles.libraryItemNameWrapped]: wrapped})}
            ref={container}
            title={typeof name === 'string' ? name : ''}
        >
            <span
                aria-hidden="true"
                className={styles.libraryItemNameMeasure}
                ref={measure}
            >{name}</span>
            <span className={styles.libraryItemNameText}>{name}</span>
        </span>
    );
};
LibraryItemName.propTypes = {name: PropTypes.node};
export default LibraryItemName;
