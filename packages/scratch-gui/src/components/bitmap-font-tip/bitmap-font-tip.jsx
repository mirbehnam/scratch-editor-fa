import PropTypes from 'prop-types';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {defineMessages, FormattedMessage, injectIntl} from 'react-intl';
import {connect} from 'react-redux';

import Modal from '../modal/modal.jsx';
import log from '../../lib/log';
import styles from './bitmap-font-tip.css';

const messages = defineMessages({
    title: {
        id: 'gui.bitmapFonts.title',
        defaultMessage: 'Persian fonts',
        description: 'Title of the bitmap text tool tip'
    }
});

const preference = 'scratch.hideBitmapFontTip';
let hidden = false;
const isHidden = () => {
    try {
        return hidden || localStorage.getItem(preference) === '1';
    } catch (error) {
        log.warn('Cannot read bitmap font tip preference', error);
        return hidden;
    }
};

const BitmapFontTip = ({mode, intl, isRtl}) => {
    const previousMode = useRef(mode);
    const [open, setOpen] = useState(false);
    const [checked, setChecked] = useState(false);
    useEffect(() => {
        // Paint also switches BIT_TEXT to TEXT automatically on format changes.
        if (mode === 'TEXT' && previousMode.current !== 'TEXT' && previousMode.current !== 'BIT_TEXT') {
            setOpen(!isHidden());
        } else if (mode !== 'TEXT') {
            setOpen(false);
        }
        previousMode.current = mode;
    }, [mode]);

    const handleCheck = useCallback(event => setChecked(event.target.checked), []);
    const handleClose = useCallback(() => {
        if (checked) {
            hidden = true;
            try {
                localStorage.setItem(preference, '1');
            } catch (error) {
                log.warn('Cannot save bitmap font tip preference', error);
            }
        }
        setOpen(false);
    }, [checked]);

    if (!open || mode !== 'TEXT') return null;
    return (
        <Modal
            className={styles.tip}
            contentLabel={intl.formatMessage(messages.title)}
            isRtl={isRtl}
            shouldCloseOnOverlayClick={false}
            onRequestClose={handleClose}
        >
            <div className={styles.body}>
                <p>
                    <FormattedMessage
                        defaultMessage="To use Persian fonts, click “Convert to Bitmap”, then type your text."
                        description="Suggest switching to bitmap before typing Persian text"
                        id="gui.bitmapFonts.hint"
                    />
                </p>
                <div className={styles.actions}>
                    <label>
                        <input
                            checked={checked}
                            type="checkbox"
                            onChange={handleCheck}
                        />
                        <FormattedMessage
                            defaultMessage="Don’t show again"
                            description="Hide the Persian font tip on this device"
                            id="gui.bitmapFonts.hide"
                        />
                    </label>
                    <button
                        type="button"
                        onClick={handleClose}
                    >
                        <FormattedMessage
                            defaultMessage="Got it"
                            description="Dismiss the bitmap font tip"
                            id="gui.bitmapFonts.dismiss"
                        />
                    </button>
                </div>
            </div>
        </Modal>
    );
};

BitmapFontTip.propTypes = {
    intl: PropTypes.shape({formatMessage: PropTypes.func.isRequired}).isRequired,
    isRtl: PropTypes.bool.isRequired,
    mode: PropTypes.string
};

export default connect(state => ({
    mode: state.scratchPaint.mode,
    isRtl: state.locales.isRtl
}))(injectIntl(BitmapFontTip));
