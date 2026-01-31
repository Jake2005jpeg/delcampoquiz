import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Button, StyleSheet, Text, View } from "react-native";
import { questions } from "../questions";

export default function ResultsScreen() {
  const router = useRouter();
  const { score } = useLocalSearchParams<{ score: string }>();
  const currentScore = Number(score ?? 0);

  const [highScore, setHighScore] = useState(0);

  useEffect(() => {
    const loadHighScore = async () => {
      const saved = await AsyncStorage.getItem("highScore");
      const savedScore = saved ? Number(saved) : 0;

      if (currentScore > savedScore) {
        await AsyncStorage.setItem("highScore", String(currentScore));
        setHighScore(currentScore);
      } else {
        setHighScore(savedScore);
      }
    };

    loadHighScore();
  }, [currentScore]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎉 Quiz Complete!</Text>
      <Text style={styles.text}>
        Your Score: {currentScore} / {questions.length}
      </Text>
      <Text style={styles.text}>
        Highest Score: {highScore}
      </Text>

      <Button title="Go Home" onPress={() => router.replace("/")} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 26,
    marginBottom: 15,
    fontWeight: "bold",
  },
  text: {
    fontSize: 18,
    marginVertical: 5,
  },
});
