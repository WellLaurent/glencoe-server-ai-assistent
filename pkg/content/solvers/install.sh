#!/bin/sh

DEST_FOLDER="/usr/local/bin"

# copy binaries to DEST_FOLDER
cd bin

for FILENAME in *; do
	cp $FILENAME $DEST_FOLDER
	chmod +x "$DEST_FOLDER/$FILENAME"
	echo "Installed '$FILENAME' in '$DEST_FOLDER'."
done
