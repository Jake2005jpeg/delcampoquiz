import { useRouter } from "expo-router";
import { useState } from "react";
import { Button, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { questions } from "../questions";

export default function QuizScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const currentQuestion = questions[currentIndex];

  const selectAnswer = (choice: string) => {
    setAnswers({ ...answers, [currentIndex]: choice });
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      let score = 0;
      questions.forEach((q, i) => {
        if (answers[i] === q.answer) score++;
      });

      router.push({
        pathname: "/results",
        params: { score: String(score) },
      });
    }
  };

  const prevQuestion = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.question}>
        {currentIndex + 1}. {currentQuestion.question}
      </Text>

      {Object.entries(currentQuestion.choices).map(([key, value]) => (
        <TouchableOpacity
          key={key}
          style={[
            styles.choice,
            answers[currentIndex] === key && styles.selected,
          ]}
          onPress={() => selectAnswer(key)}
        >
          <Text>{key}. {value}</Text>
        </TouchableOpacity>
      ))}

      <View style={styles.buttons}>
        <Button
          title="Previous"
          onPress={prevQuestion}
          disabled={currentIndex === 0}
        />
        <Button
          title={currentIndex === questions.length - 1 ? "Finish" : "Next"}
          onPress={nextQuestion}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
  },
  question: {
    fontSize: 20,
    marginBottom: 15,
    fontWeight: "600",
  },
  choice: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 6,
    marginVertical: 6,
  },
  selected: {
    backgroundColor: "#cce5ff",
  },
  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
});
