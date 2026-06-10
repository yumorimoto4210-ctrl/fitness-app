import { Dimensions, StyleSheet } from "react-native";

const screenWidth = Dimensions.get("window").width;

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 20,
    alignItems: "center",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 10,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 25,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 10,
    marginTop: 10,
    textAlign: "center",
  },
  chartWrapper: { width: screenWidth - 60, height: 360 },
  centerBox: { height: 360, justifyContent: "center", alignItems: "center" },
  emptyText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#64748b",
    marginBottom: 10,
  },
  emptySubText: { fontSize: 14, color: "#94a3b8" },
  periodSelectorContainer: {
    flexDirection: "row",
    backgroundColor: "#e2e8f0",
    padding: 4,
    borderRadius: 12,
    width: "100%",
    justifyContent: "space-between",
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 10,
  },
  periodButtonActive: {
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  periodButtonText: { fontSize: 14, fontWeight: "600", color: "#64748b" },
  periodButtonTextActive: { color: "#10b981", fontWeight: "bold" },
});
