import {localizeDownloadedItem, downloadedFirst} from '../lib/downloaded-item-name';
import {
    downloadedTag, loadDownloadedSprites, addDownloadedSprite
} from '../lib/downloaded-sprites';
import log from '../lib/log';
import bindAll from 'lodash.bindall';
import PropTypes from 'prop-types';
import React from 'react';
import {injectIntl, defineMessages} from 'react-intl';
import {connect} from 'react-redux';
import intlShape from '../lib/intlShape.js';
import {spriteShape} from '../lib/assets-prop-types.js';
import VM from '@scratch/scratch-vm';
import mergeDynamicAssets from '../lib/merge-dynamic-assets.js';

import spriteLibraryContent from '../lib/libraries/sprites.json';
import randomizeSpritePosition from '../lib/randomize-sprite-position';
import spriteTags from '../lib/libraries/sprite-tags';
import translateLibraryName from '../lib/libraries/translate-library-name.js';

import LibraryComponent from '../components/library/library.jsx';
import {GUIStoragePropType} from '../gui-config';

const messages = defineMessages({
    downloadFailed: {
        id: 'gui.spriteLibrary.downloadFailed',
        defaultMessage: 'This downloaded sprite could not be opened.',
        description: 'Error when a downloaded sprite file cannot be loaded'
    },
    libraryTitle: {
        defaultMessage: 'Choose a Sprite',
        description: 'Heading for the sprite library',
        id: 'gui.spriteLibrary.chooseASprite'
    }
});

class SpriteLibrary extends React.PureComponent {
    constructor (props) {
        super(props);
        bindAll(this, [
            'handleItemSelect',
            'getItemName',
            'mergeDynamicAssets'
        ]);
        this.processedSprites = {};
        this.state = {downloaded: []};
    }
    componentDidMount () {
        this.mounted = true;
        loadDownloadedSprites().then(downloaded => {
            if (this.mounted) this.setState({downloaded});
        })
            .catch(error => log.warn('SpriteLibrary: cannot load downloaded catalog', error));
    }
    componentWillUnmount () {
        this.mounted = false;
    }
    handleItemSelect (item) {
        if (item.downloadedSpriteUrl) {
            addDownloadedSprite(this.props.vm, item).then(() => this.props.onActivateBlocksTab())
                .catch(error => {
                    log.warn('SpriteLibrary: cannot add downloaded sprite', item.downloadedSpriteUrl, error);
                    alert(this.props.intl.formatMessage(messages.downloadFailed)); // eslint-disable-line no-alert
                });
            return;
        }
        // Randomize position of library sprite
        randomizeSpritePosition(item);
        const localizedItem = {
            ...item,
            name: this.getItemName(item.name)
        };
        this.props.vm.addSprite(JSON.stringify(localizedItem)).then(() => {
            this.props.onActivateBlocksTab();
        });
    }
    getItemName (name) {
        return translateLibraryName('sprites', name, this.props.intl.locale);
    }
    mergeDynamicAssets () {
        if (this.processedSprites.source === this.props.dynamicSprites) {
            return this.processedSprites.data;
        }
        this.processedSprites = mergeDynamicAssets(
            spriteLibraryContent,
            this.props.dynamicSprites
        );
        return this.processedSprites.data;
    }
    render () {
        const data = [...this.mergeDynamicAssets(), ...this.state.downloaded.map(item =>
            localizeDownloadedItem(item, this.props.intl.locale))];
        return (
            <LibraryComponent
                data={downloadedFirst(data)}
                getItemName={this.getItemName}
                id="spriteLibrary"
                storage={this.props.storage}
                tags={this.state.downloaded.length ? [downloadedTag, ...spriteTags] : spriteTags}
                title={this.props.intl.formatMessage(messages.libraryTitle)}
                onItemSelected={this.handleItemSelect}
                onRequestClose={this.props.onRequestClose}
            />
        );
    }
}

const mapStateToProps = state => ({
    dynamicSprites: state.scratchGui.dynamicAssets.sprites,
    storage: state.scratchGui.config.storage
});

SpriteLibrary.propTypes = {
    dynamicSprites: PropTypes.arrayOf(spriteShape),
    intl: intlShape.isRequired,
    onActivateBlocksTab: PropTypes.func.isRequired,
    onRequestClose: PropTypes.func,
    storage: GUIStoragePropType,
    vm: PropTypes.instanceOf(VM).isRequired
};

export default injectIntl(connect(mapStateToProps)(SpriteLibrary));
