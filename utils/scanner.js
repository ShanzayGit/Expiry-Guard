import TextRecognition from "@react-native-ml-kit/text-recognition";
import * as ImagePicker from "expo-image-picker";

export async function takePhoto() {
  try {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      return { error: "Camera permission denied" };
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 1,
      allowsEditing: true,
    });

    if (result.canceled || !result.assets?.length) {
      return { canceled: true };
    }

    return { uri: result.assets[0].uri };
  } catch (error) {
    console.error("CAMERA ERROR:", error);
    return { error: error.message };
  }
}

export async function pickFromGallery() {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
      allowsEditing: true,
    });

    if (result.canceled || !result.assets?.length) {
      return { canceled: true };
    }

    return { uri: result.assets[0].uri };
  } catch (error) {
    console.error("GALLERY ERROR:", error);
    return { error: error.message };
  }
}

export async function readText(uri) {
  try {
    if (!uri) {
      throw new Error("No image URI provided");
    }

    console.log("STARTING OCR:", uri);

    const result = await TextRecognition.recognize(uri);

    console.log("FULL OCR RESULT:", JSON.stringify(result, null, 2));

    const text = result?.text || "";

    console.log("RECOGNIZED TEXT:", text);

    if (!text.trim()) {
      console.warn("OCR DID NOT RECOGNIZE ANY TEXT");
    }

    return text;
  } catch (error) {
    console.error("OCR FAILED:", error);
    throw error;
  }
}
