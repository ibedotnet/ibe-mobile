import React, { useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Path } from "react-native-svg";
import PropTypes from "prop-types";

import SignaturePad, {
  DEFAULT_SIGNATURE_PAD_WIDTH,
  getSignaturePathData,
  hasSignatureInk,
} from "./SignaturePad";

const PREVIEW_HEIGHT = 120;
const PREVIEW_PADDING = 12;

const getInkViewBox = (paths = []) => {
  const points = paths
    .filter((path) => Array.isArray(path) && path.length > 1)
    .flat();
  if (!points.length) {
    return "0 0 1 1";
  }
  const minX = Math.min(...points.map((point) => point.x));
  const maxX = Math.max(...points.map((point) => point.x));
  const minY = Math.min(...points.map((point) => point.y));
  const maxY = Math.max(...points.map((point) => point.y));
  return `${minX - PREVIEW_PADDING} ${minY - PREVIEW_PADDING} ${
    maxX - minX + PREVIEW_PADDING * 2
  } ${maxY - minY + PREVIEW_PADDING * 2}`;
};

const SignatureField = ({ title, paths, onChange, labels }) => {
  const { height: windowHeight } = useWindowDimensions();
  const [visible, setVisible] = useState(false);
  const [draftPaths, setDraftPaths] = useState([]);
  const [padWidth, setPadWidth] = useState(DEFAULT_SIGNATURE_PAD_WIDTH);
  const padHeight = Math.round(
    Math.min(Math.max(windowHeight * 0.45, 220), 420)
  );
  const signed = hasSignatureInk(paths);

  const open = () => {
    setDraftPaths([]);
    setVisible(true);
  };

  const done = () => {
    onChange(hasSignatureInk(draftPaths) ? draftPaths : [], {
      width: padWidth,
      height: padHeight,
    });
    setVisible(false);
  };

  return (
    <View>
      <TouchableOpacity
        style={[styles.preview, signed && styles.previewSigned]}
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={title}
      >
        {signed ? (
          <Svg
            width="100%"
            height={PREVIEW_HEIGHT}
            viewBox={getInkViewBox(paths)}
          >
            {paths.map((path, index) => (
              <Path
                key={`preview-${index}`}
                d={getSignaturePathData(path)}
                fill="none"
                stroke="#111827"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </Svg>
        ) : (
          <View style={styles.placeholderContent}>
            <Ionicons name="create-outline" size={24} color="#005eb8" />
            <Text style={styles.placeholderText}>{labels.tapToSign}</Text>
          </View>
        )}
      </TouchableOpacity>
      {signed && (
        <TouchableOpacity
          style={styles.resignButton}
          onPress={open}
          accessibilityRole="button"
        >
          <Text style={styles.resignText}>{labels.signAgain}</Text>
        </TouchableOpacity>
      )}

      <Modal
        visible={visible}
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <SafeAreaView
          style={styles.modalContainer}
          edges={["top", "right", "bottom", "left"]}
        >
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setVisible(false)}
              accessibilityRole="button"
            >
              <Text style={styles.cancelText}>{labels.cancel}</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle} numberOfLines={1}>
              {title}
            </Text>
            <TouchableOpacity
              onPress={done}
              disabled={!hasSignatureInk(draftPaths)}
              accessibilityRole="button"
            >
              <Text
                style={[
                  styles.doneText,
                  !hasSignatureInk(draftPaths) && styles.doneTextDisabled,
                ]}
              >
                {labels.done}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            <SignaturePad
              paths={draftPaths}
              onChange={setDraftPaths}
              width={padWidth}
              onWidthChange={setPadWidth}
              height={padHeight}
              placeholder={labels.signHere}
              clearLabel={labels.clear}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
};

SignatureField.propTypes = {
  title: PropTypes.string.isRequired,
  paths: PropTypes.array.isRequired,
  onChange: PropTypes.func.isRequired,
  labels: PropTypes.shape({
    tapToSign: PropTypes.string,
    signAgain: PropTypes.string,
    signHere: PropTypes.string,
    clear: PropTypes.string,
    cancel: PropTypes.string,
    done: PropTypes.string,
  }).isRequired,
};

const styles = StyleSheet.create({
  preview: {
    height: PREVIEW_HEIGHT,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#93c5fd",
    borderRadius: 8,
    backgroundColor: "#f8fbff",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  previewSigned: {
    borderStyle: "solid",
    borderColor: "#b9d5ef",
    backgroundColor: "#fff",
  },
  placeholderContent: {
    alignItems: "center",
    rowGap: 4,
  },
  placeholderText: {
    color: "#005eb8",
    fontSize: 15,
    fontWeight: "600",
  },
  resignButton: {
    alignSelf: "flex-end",
    paddingVertical: 8,
  },
  resignText: {
    color: "#005eb8",
    fontWeight: "600",
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "#f6f8fb",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 0.5,
    borderBottomColor: "#d7dee8",
  },
  modalTitle: {
    flex: 1,
    textAlign: "center",
    color: "#111827",
    fontSize: 17,
    fontWeight: "bold",
  },
  cancelText: {
    color: "#6b7280",
    fontSize: 16,
  },
  doneText: {
    color: "#005eb8",
    fontSize: 16,
    fontWeight: "bold",
  },
  doneTextDisabled: {
    color: "#9ca3af",
  },
  modalBody: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
  },
});

export default SignatureField;
