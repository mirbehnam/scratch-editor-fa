export const PopupSide = {
    UP: 'up',
    DOWN: 'down',
    LEFT: 'left',
    RIGHT: 'right'
};

export const PopupAlign = {
    UP: 'up',
    DOWN: 'down',
    LEFT: 'left',
    RIGHT: 'right',
    CENTER: 'center'
};

const calculatePopupPosition = ({
    relativeElementRef,
    popupRef,
    side,
    align = PopupAlign.CENTER,
    popupWidth,
    spaceForArrow,
    arrowHeight,
    arrowWidth,
    counterOffset = 5, // Amount of space between the edge of target and
    // the edge of the popup it is aligned with
    arrowOffsetFromBottom = 0 // Amount of space for indentation of arrow inwards the popup
}) => {
    const el = relativeElementRef?.current;
    const modalEl = popupRef?.current;
    if (!el || !modalEl) return {};

    const modalRect = modalEl.getBoundingClientRect();
    const modalHeight = modalRect.height;
    const targetRect = el.getBoundingClientRect();
    const horizontal = side === PopupSide.LEFT || side === PopupSide.RIGHT;
    const margin = 8;
    if (horizontal) {
        popupWidth = modalRect.width;
        const availableLeft = targetRect.left - margin;
        const availableRight = window.innerWidth - targetRect.right - margin;
        const preferred = side === PopupSide.LEFT ? availableLeft : availableRight;
        if (preferred < popupWidth + spaceForArrow) {
            side = availableRight > availableLeft ? PopupSide.RIGHT : PopupSide.LEFT;
        }
    }

    let top = 0;
    let left = 0;
    let arrowTop = 0;
    let arrowLeft = 0;

    switch (side) {
    case PopupSide.UP:
        top = targetRect.top - modalHeight - spaceForArrow;
        break;
    case PopupSide.DOWN:
        top = targetRect.bottom + spaceForArrow;
        break;
    case PopupSide.LEFT:
        left = targetRect.left - popupWidth - spaceForArrow;
        break;
    case PopupSide.RIGHT:
        left = targetRect.right + spaceForArrow;
        break;
    }

    switch (side) {
    case PopupSide.UP:
    case PopupSide.DOWN:
        if (align === PopupAlign.LEFT) {
            left = (targetRect.left + targetRect.width) - popupWidth + counterOffset;
        } else if (align === PopupAlign.RIGHT) {
            left = targetRect.left - counterOffset;
        } else {
            left = targetRect.left + ((targetRect.width - popupWidth) / 2);
        }
        break;

    case PopupSide.LEFT:
    case PopupSide.RIGHT:
        if (align === PopupAlign.UP) {
            top = (targetRect.top + targetRect.height) - modalHeight - counterOffset;
        } else if (align === PopupAlign.DOWN) {
            top = targetRect.top - counterOffset;
        } else {
            top = targetRect.top + ((targetRect.height - modalHeight) / 2);
        }
        break;
    }

    // Arrow positioning
    switch (side) {
    case PopupSide.UP:
        arrowTop = targetRect.top - spaceForArrow - arrowOffsetFromBottom;
        arrowLeft = targetRect.left + ((targetRect.width - arrowWidth) / 2);
        break;
    case PopupSide.DOWN:
        arrowTop = targetRect.top + targetRect.height + spaceForArrow - arrowHeight + arrowOffsetFromBottom;
        arrowLeft = targetRect.left + ((targetRect.width - arrowWidth) / 2);
        break;
    case PopupSide.LEFT:
        arrowTop = targetRect.top + ((targetRect.height - arrowHeight) / 2);
        arrowLeft = targetRect.left - spaceForArrow - arrowOffsetFromBottom;
        break;
    case PopupSide.RIGHT:
        arrowTop = targetRect.top + ((targetRect.height - arrowHeight) / 2);
        arrowLeft = targetRect.left + targetRect.width + spaceForArrow - arrowWidth + arrowOffsetFromBottom;
        break;
    }

    if (horizontal) {
        const originalLeft = left;
        left = Math.max(margin, Math.min(left, window.innerWidth - popupWidth - margin));
        top = Math.max(margin, Math.min(top, window.innerHeight - modalHeight - margin));
        arrowTop = Math.max(top + margin, Math.min(arrowTop, top + modalHeight - arrowHeight - margin));
        // On narrow screens the popup may overlap its anchor.
        if (originalLeft !== left) return {top, left, hideArrow: true};
    }
    return {top, left, arrowTop, arrowLeft, side};
};

export default calculatePopupPosition;
