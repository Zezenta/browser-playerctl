class YoutubeMusic extends MprisBase {
    constructor() {
        console.log('YoutubeMusic', 'constructor')
        super('Youtube Music');
    }

    init() {
        console.log('YoutubeMusic', 'init')
        this.update()

        setInterval(() => this.update(), 2000)
    }

    getPosition(callback) {
        const video = document.querySelector('video');
        if (video) {
            callback(Math.round(video.currentTime * 1e6));
        } else {
            callback(0);
        }
    }

    setRate(callback) {
        // Not supported 
    }

    setVolume(callback, value) {
        const video = document.querySelector('video');
        if (video) {
            video.volume = value;
        }
        callback()
        this.update()
    }

    setShuffle(callback, value) {

    }

    setLoopStatus(callback, value) {

    }

    setFullscreen(callback) {
        // Not supported 
    }

    next(callback) {
        console.log('YoutubeMusic', 'next', arguments)
        $('.next-button').click()
        
        callback()
        this.update()
    }

    previous(callback) {
        console.log('YoutubeMusic', 'previous', arguments)
        $('.previous-button').click()

        callback()
        this.update()
    }

    playPause(callback) {
        console.log('YoutubeMusic', 'playPause', arguments)
        const video = document.querySelector('video');
        if (video) {
            if (video.paused) video.play(); else video.pause();
        }
        
        callback()
        this.update()
    }

    pause(callback) {
        console.log('YoutubeMusic', 'pause', arguments)
        const video = document.querySelector('video');
        if (video) video.pause();

        callback()
        this.update()
    }

    play(callback) {
        console.log('YoutubeMusic', 'play', arguments)
        const video = document.querySelector('video');
        if (video) video.play();
        
        callback()
        this.update()
    }

    seek(callback, offset) {
        console.log('YoutubeMusic', 'seek', arguments)
        const video = document.querySelector('video');
        if (video) {
            video.currentTime += offset / 1e6;
        }
        callback()
        this.update()
    }

    setPosition(callback, trackId, position) {
        console.log('YoutubeMusic', 'setPosition', arguments)
        const video = document.querySelector('video');
        if (video) {
            video.currentTime = position / 1e6;
        }
        callback()
        this.update()
    }

    update(callback) {
        const video = document.querySelector('video');
        if (!video) return;

        this.media.PlaybackStatus = video.paused ? 'Paused' : 'Playing';
        this.media.Volume = video.volume;
        
        const playerBar = $('ytmusic-player-bar');
        if (!playerBar.length) return;

        const title = playerBar.find('.title').text().trim();
        const subtitle = playerBar.find('.subtitle').text().trim();
        const image = playerBar.find('.image').attr('src');
        
        if (title) {
            this.media.Metadata["mpris:trackid"] = title;
            this.media.Metadata["xesam:title"] = title;
        }
        
        if (image) {
            this.media.Metadata["mpris:artUrl"] = image;
        }

        this.media.Metadata["xesam:url"] = window.location.href;
        
        if (video.duration) {
            this.media.Metadata["mpris:length"] = Math.round(video.duration * 1e6);
        }

        if (subtitle) {
            const parts = subtitle.split('•').map(p => p.trim());
            if (parts.length >= 2) {
                this.media.Metadata["xesam:artist"] = [parts[0].replace(/\n/g, ' ')];
                this.media.Metadata["xesam:album"] = parts[1].replace(/\n/g, ' ');
                this.media.Metadata["xesam:albumArtist"] = [parts[0].replace(/\n/g, ' ')];
            }
        }
        
        this.media.CanGoNext = !playerBar.find('.next-button').prop('disabled');
        this.media.CanGoPrevious = !playerBar.find('.previous-button').prop('disabled');

        console.log('this.media', this.media);

        if (!_.isEqual(this.oldMedia, this.media)) {
            this.oldMedia = _.cloneDeep(this.media);
            this.changed(this.media);
        }
    }

    microSeconds(position) {
        const parts = position.split(':').reverse();
        let seconds = 0;
        if (parts.length >= 1) seconds += parseInt(parts[0]);
        if (parts.length >= 2) seconds += parseInt(parts[1]) * 60;
        if (parts.length >= 3) seconds += parseInt(parts[2]) * 3600;
        return seconds * 1e6;
    }
}

// Assign to window to prevent garbage collection as per user hint
window.youtubeMusic = new YoutubeMusic();

var checkExist = setInterval(function() {
    if ($("ytmusic-player-bar").length) {
       console.log('YoutubeMusic', 'checkExist', arguments)
       clearInterval(checkExist);
       window.youtubeMusic.init()
    }
 }, 100); 
