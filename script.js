(() => {
    'use strict';

    const config = {
        totalFrames: 11,
        imagePath: 'banner/lego_',
        imageExtension: '.jpg',
        firstFrame: 1,
        framePadding: 3,
        sensitivity: 8
    };

    const container = document.getElementById('spin-container');
    const image = document.getElementById('myImg');
    const preloadContainer = document.getElementById('preload-imgs');

    if (!container || !image || !preloadContainer) {
        console.error(
            'Spin 360: elementos necessários não encontrados.'
        );
        return;
    }

    let currentFrame = config.firstFrame;
    let lastX = 0;
    let isDragging = false;
    let accumulatedDistance = 0;

    function padNumber(number) {
        return String(number).padStart(
            config.framePadding,
            '0'
        );
    }

    function getFrameURL(frame) {
        return (
            config.imagePath +
            padNumber(frame) +
            config.imageExtension
        );
    }

    function normalizeFrame(frame) {
        const first = config.firstFrame;
        const last = config.totalFrames;

        if (frame > last) {
            return first;
        }

        if (frame < first) {
            return last;
        }

        return frame;
    }

    function showFrame(frame) {
        currentFrame = normalizeFrame(frame);

        image.src = getFrameURL(currentFrame);
    }

    function preloadImages() {
        for (
            let frame = config.firstFrame;
            frame <= config.totalFrames;
            frame++
        ) {
            const preloadImage = new Image();

            preloadImage.src = getFrameURL(frame);

            preloadContainer.appendChild(
                preloadImage
            );
        }
    }

    function moveFrames(direction, amount) {
        for (let i = 0; i < amount; i++) {
            currentFrame += direction;
            currentFrame = normalizeFrame(
                currentFrame
            );
        }

        image.src = getFrameURL(currentFrame);
    }

    function handlePointerDown(event) {
        if (event.pointerType === 'mouse' && event.button !== 0) {
            return;
        }

        isDragging = true;

        lastX = event.clientX;
        accumulatedDistance = 0;

        container.classList.add('is-dragging');

        if (container.setPointerCapture) {
            try {
                container.setPointerCapture(
                    event.pointerId
                );
            } catch (error) {
                console.warn(
                    'Spin 360: não foi possível capturar o ponteiro.',
                    error
                );
            }
        }
    }

    function handlePointerMove(event) {
        if (!isDragging) {
            return;
        }

        const currentX = event.clientX;
        const distance = currentX - lastX;

        lastX = currentX;
        accumulatedDistance += distance;

        const distanceToMove =
            Math.abs(accumulatedDistance);

        if (
            distanceToMove <
            config.sensitivity
        ) {
            return;
        }

        const framesToMove = Math.floor(
            distanceToMove /
            config.sensitivity
        );

        if (framesToMove <= 0) {
            return;
        }

        const direction =
            accumulatedDistance < 0
                ? 1
                : -1;

        moveFrames(
            direction,
            framesToMove
        );

        accumulatedDistance =
            accumulatedDistance -
            (
                Math.sign(accumulatedDistance) *
                framesToMove *
                config.sensitivity
            );
    }

    function stopDragging(event) {
        if (!isDragging) {
            return;
        }

        isDragging = false;

        container.classList.remove(
            'is-dragging'
        );

        if (
            event &&
            container.releasePointerCapture &&
            container.hasPointerCapture &&
            container.hasPointerCapture(
                event.pointerId
            )
        ) {
            try {
                container.releasePointerCapture(
                    event.pointerId
                );
            } catch (error) {
                console.warn(
                    'Spin 360: não foi possível liberar o ponteiro.',
                    error
                );
            }
        }

        accumulatedDistance = 0;
    }

    function preventImageDrag(event) {
        event.preventDefault();
    }

    image.addEventListener(
        'dragstart',
        preventImageDrag
    );

    container.addEventListener(
        'pointerdown',
        handlePointerDown
    );

    container.addEventListener(
        'pointermove',
        handlePointerMove
    );

    container.addEventListener(
        'pointerup',
        stopDragging
    );

    container.addEventListener(
        'pointercancel',
        stopDragging
    );

    container.addEventListener(
        'lostpointercapture',
        stopDragging
    );

    preloadImages();

    showFrame(
        config.firstFrame
    );
})();