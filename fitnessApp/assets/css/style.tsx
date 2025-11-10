import { Dimensions, StyleSheet } from "react-native";

const GlobalCss = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'lightblue',
        justifyContent: 'center',
        flexDirection: 'row',
    },

    background: {
        backgroundColor: 'white',
        width: Dimensions.get('window').width * 0.7,
        borderRadius: 20,
        overflow: 'hidden',
        marginTop: 20,
        margin: 'auto',
    },
})

export default GlobalCss;