// Components/OrderPDF.js
import React from "react";
import { Page, Text, View, Document, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 20, fontSize: 12, fontFamily: "Courier" },
  header: { textAlign: "center", marginBottom: 10 },
  row: { display: "flex", flexDirection: "row", justifyContent: "space-between" },
  footer: { textAlign: "center", marginTop: 10, fontSize: 10 },
});

export const OrderPDF = ({ order }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <Text>My Store</Text>
        <Text>Order Receipt</Text>
        <Text>Order ID: {order?.id}</Text>
        <Text>Cashier: {order?.created_by?.name || "N/A"}</Text>
        <Text>{new Date(order?.created_at).toLocaleString()}</Text>
      </View>

      <View>
        <Text>Items:</Text>
        {order?.items?.map((item) => (
          <View key={item.id} style={styles.row}>
            <Text>{item.name} x{item.quantity}</Text>
            <Text>৳{item.price * item.quantity}</Text>
          </View>
        ))}
      </View>

      <View style={styles.row}>
        <Text>Total:</Text>
        <Text>৳{order?.total}</Text>
      </View>

      <View style={styles.footer}>
        <Text>Thank you for your purchase!</Text>
      </View>
    </Page>
  </Document>
);
